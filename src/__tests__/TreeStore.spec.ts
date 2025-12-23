import { describe, it, expect, beforeEach } from 'vitest'
import { TreeStore } from '../stores/index'

describe('TreeStore', () => {
  let treeStore: TreeStore
  const mockItems = [
    { id: 1, label: 'Root 1' },
    { id: 2, parent: 1, label: 'Child 1.1' },
    { id: 3, parent: 1, label: 'Child 1.2' },
    { id: 4, parent: 2, label: 'Grandchild 1.1.1' },
    { id: 5, label: 'Root 2' },
    { id: 6, parent: 5, label: 'Child 2.1' },
  ]

  beforeEach(() => {
    treeStore = new TreeStore(JSON.parse(JSON.stringify(mockItems)))
  })

  describe('constructor', () => {
    it('should initialize with items', () => {
      expect(treeStore.items).toEqual(mockItems)
    })

    it('should create empty store when no items provided', () => {
      const emptyStore = new TreeStore([])
      expect(emptyStore.items).toEqual([])
    })
  })

  describe('getAll', () => {
    it('should return all items', () => {
      const items = treeStore.getAll()
      expect(items).toEqual(mockItems)
      expect(items.length).toBe(6)
    })

    it('should return empty array when no items', () => {
      const emptyStore = new TreeStore([])
      expect(emptyStore.getAll()).toEqual([])
    })
  })

  describe('getItem', () => {
    it('should return item by numeric id', () => {
      const item = treeStore.getItem(1)
      expect(item).toEqual({ id: 1, label: 'Root 1' })
    })

    it('should return item by string id', () => {
      const storeWithStringIds = new TreeStore([{ id: 'a1', label: 'Item A' }])
      const item = storeWithStringIds.getItem('a1')
      expect(item).toEqual({ id: 'a1', label: 'Item A' })
    })

    it('should return undefined when item not found', () => {
      const item = treeStore.getItem(999)
      expect(item).toBeUndefined()
    })

    it('should return undefined from empty store', () => {
      const emptyStore = new TreeStore([])
      const item = emptyStore.getItem(1)
      expect(item).toBeUndefined()
    })
  })

  describe('getChildren', () => {
    it('should return direct children of a parent', () => {
      const children = treeStore.getChildren(1)
      expect(children.length).toBe(2)
      expect(children).toContainEqual({ id: 2, parent: 1, label: 'Child 1.1' })
      expect(children).toContainEqual({ id: 3, parent: 1, label: 'Child 1.2' })
    })

    it('should return empty array when parent has no children', () => {
      const children = treeStore.getChildren(4)
      expect(children).toEqual([])
    })

    it('should return empty array when parent does not exist', () => {
      const children = treeStore.getChildren(999)
      expect(children).toEqual([])
    })

    it('should work with string parent id', () => {
      const storeWithStringIds = new TreeStore([
        { id: 'parent1', label: 'Parent' },
        { id: 'child1', parent: 'parent1', label: 'Child' },
      ])
      const children = storeWithStringIds.getChildren('parent1')
      expect(children.length).toBe(1)
      expect(children[0].id).toBe('child1')
    })
  })

  describe('getAllChildren', () => {
    it('should return all descendants recursively', () => {
      const allChildren = treeStore.getAllChildren(1)
      expect(allChildren.length).toBe(3)
      expect(allChildren.map((item) => item.id)).toEqual([2, 3, 4])
    })

    it('should return empty array when no descendants', () => {
      const allChildren = treeStore.getAllChildren(4)
      expect(allChildren).toEqual([])
    })

    it('should return empty array when parent does not exist', () => {
      const allChildren = treeStore.getAllChildren(999)
      expect(allChildren).toEqual([])
    })

    it('should handle multiple levels of nesting', () => {
      const store = new TreeStore([
        { id: 1, label: 'Level 1' },
        { id: 2, parent: 1, label: 'Level 2' },
        { id: 3, parent: 2, label: 'Level 3' },
        { id: 4, parent: 3, label: 'Level 4' },
      ])
      const allChildren = store.getAllChildren(1)
      expect(allChildren.length).toBe(3)
      expect(allChildren.map((item) => item.id)).toEqual([2, 3, 4])
    })

    it('should work with string ids', () => {
      const storeWithStringIds = new TreeStore([
        { id: 'a', label: 'A' },
        { id: 'b', parent: 'a', label: 'B' },
        { id: 'c', parent: 'b', label: 'C' },
      ])
      const allChildren = storeWithStringIds.getAllChildren('a')
      expect(allChildren.map((item) => item.id)).toEqual(['b', 'c'])
    })
  })

  describe('getAllParents', () => {
    it('should return all ancestors up to root', () => {
      const parents = treeStore.getAllParents(4)
      expect(parents.length).toBe(2)
      expect(parents[0].id).toBe(2)
      expect(parents[1].id).toBe(1)
    })

    it('should return empty array for root item', () => {
      const parents = treeStore.getAllParents(1)
      expect(parents).toEqual([])
    })

    it('should return direct parent for child', () => {
      const parents = treeStore.getAllParents(2)
      expect(parents.length).toBe(1)
      expect(parents[0].id).toBe(1)
    })

    it('should return empty array when item does not exist', () => {
      const parents = treeStore.getAllParents(999)
      expect(parents).toEqual([])
    })

    it('should work with string ids', () => {
      const storeWithStringIds = new TreeStore([
        { id: 'a', label: 'A' },
        { id: 'b', parent: 'a', label: 'B' },
        { id: 'c', parent: 'b', label: 'C' },
      ])
      const parents = storeWithStringIds.getAllParents('c')
      expect(parents.length).toBe(2)
      expect(parents.map((item) => item.id)).toEqual(['b', 'a'])
    })

    it('should handle missing parent gracefully', () => {
      const store = new TreeStore([
        { id: 1, label: 'Root' },
        { id: 2, parent: 999, label: 'Orphan' },
      ])
      const parents = store.getAllParents(2)
      expect(parents).toEqual([])
    })
  })

  describe('addItem', () => {
    it('should add new item to store', () => {
      const newItem = { id: 7, parent: 5, label: 'Child 2.2' }
      treeStore.addItem(newItem)
      expect(treeStore.items.length).toBe(7)
      expect(treeStore.getItem(7)).toEqual(newItem)
    })

    it('should add item without parent', () => {
      const newItem = { id: 8, label: 'New Root' }
      treeStore.addItem(newItem)
      expect(treeStore.getItem(8)).toEqual(newItem)
    })

    it('should add multiple items', () => {
      const item1 = { id: 7, label: 'Item 7' }
      const item2 = { id: 8, label: 'Item 8' }
      treeStore.addItem(item1)
      treeStore.addItem(item2)
      expect(treeStore.items.length).toBe(8)
      expect(treeStore.getItem(7)).toEqual(item1)
      expect(treeStore.getItem(8)).toEqual(item2)
    })

    it('should add item with string id', () => {
      const newItem = { id: 'new', parent: 'a', label: 'New Item' }
      treeStore.addItem(newItem)
      expect(treeStore.getItem('new')).toEqual(newItem)
    })
  })

  describe('removeItem', () => {
    it('should remove item by id', () => {
      treeStore.removeItem(3)
      expect(treeStore.getItem(3)).toBeUndefined()
      expect(treeStore.items.length).toBe(5)
    })

    it('should remove item and its descendants', () => {
      treeStore.removeItem(1)
      expect(treeStore.getItem(1)).toBeUndefined()
      expect(treeStore.getItem(2)).toBeUndefined()
      expect(treeStore.getItem(3)).toBeUndefined()
      expect(treeStore.getItem(4)).toBeUndefined()
      expect(treeStore.items.length).toBe(2)
    })

    it('should not affect other branches', () => {
      treeStore.removeItem(2)
      expect(treeStore.getItem(1)).toBeDefined()
      expect(treeStore.getItem(5)).toBeDefined()
      expect(treeStore.getItem(6)).toBeDefined()
    })

    it('should handle removal of non-existent item', () => {
      const originalLength = treeStore.items.length
      treeStore.removeItem(999)
      expect(treeStore.items.length).toBe(originalLength)
    })

    it('should work with string ids', () => {
      const storeWithStringIds = new TreeStore([
        { id: 'a', label: 'A' },
        { id: 'b', parent: 'a', label: 'B' },
      ])
      storeWithStringIds.removeItem('a')
      expect(storeWithStringIds.getItem('a')).toBeUndefined()
      expect(storeWithStringIds.getItem('b')).toBeUndefined()
    })
  })

  describe('updateItem', () => {
    it('should update existing item', () => {
      const updatedItem = { id: 1, label: 'Updated Root 1' }
      treeStore.updateItem(updatedItem)
      expect(treeStore.getItem(1)).toEqual(updatedItem)
    })

    it('should update item properties', () => {
      const updatedItem = { id: 2, parent: 5, label: 'Moved Child' }
      treeStore.updateItem(updatedItem)
      expect(treeStore.getItem(2)).toEqual(updatedItem)
    })

    it('should throw error when item not found', () => {
      const nonExistentItem = { id: 999, label: 'Non-existent' }
      expect(() => treeStore.updateItem(nonExistentItem)).toThrow(
        'Item with id 999 not found'
      )
    })

    it('should work with string ids', () => {
      const storeWithStringIds = new TreeStore([{ id: 'a', label: 'A' }])
      const updatedItem = { id: 'a', label: 'Updated A' }
      storeWithStringIds.updateItem(updatedItem)
      expect(storeWithStringIds.getItem('a')).toEqual(updatedItem)
    })

    it('should maintain other items unchanged', () => {
      const updatedItem = { id: 1, label: 'Updated Root 1' }
      const item2Before = treeStore.getItem(2)
      treeStore.updateItem(updatedItem)
      expect(treeStore.getItem(2)).toEqual(item2Before)
    })

    it('should throw specific error message with correct id', () => {
      const nonExistentItem = { id: 'missing', label: 'Missing' }
      expect(() => treeStore.updateItem(nonExistentItem)).toThrow(
        'Item with id missing not found'
      )
    })
  })

  describe('integration tests', () => {
    it('should handle tree manipulation operations in sequence', () => {
      treeStore.addItem({ id: 7, parent: 6, label: 'Child 2.1.1' })
      expect(treeStore.getAllChildren(6).length).toBe(1)

      treeStore.updateItem({ id: 7, parent: 5, label: 'Child 2.2' })
      expect(treeStore.getAllChildren(6).length).toBe(0)
      expect(treeStore.getAllChildren(5).length).toBe(2)

      treeStore.removeItem(5)
      expect(treeStore.getItem(5)).toBeUndefined()
      expect(treeStore.getItem(7)).toBeUndefined()
    })

    it('should maintain tree structure consistency after operations', () => {
      const originalAllItemsLength = treeStore.getAll().length

      treeStore.addItem({ id: 100, parent: 1, label: 'New Child' })
      expect(treeStore.getAll().length).toBe(originalAllItemsLength + 1)

      treeStore.removeItem(100)
      expect(treeStore.getAll().length).toBe(originalAllItemsLength)

      expect(treeStore.getAllParents(4).length).toEqual(2)
    })

    it('should support building and navigating complex trees', () => {
      const complexStore = new TreeStore([
        { id: 1, label: 'Root' },
        { id: 2, parent: 1, label: 'Branch A' },
        { id: 3, parent: 1, label: 'Branch B' },
        { id: 4, parent: 2, label: 'Leaf A1' },
        { id: 5, parent: 2, label: 'Leaf A2' },
        { id: 6, parent: 3, label: 'Leaf B1' },
      ])

      expect(complexStore.getChildren(1).length).toBe(2)
      expect(complexStore.getChildren(2).length).toBe(2)
      expect(complexStore.getAllChildren(1).length).toBe(5)
      expect(complexStore.getAllParents(4)).toHaveLength(2)
    })
  })
})
