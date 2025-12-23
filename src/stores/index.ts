class TreeStore {
  items: Item[]

  constructor(items: Item[]) {
    this.items = items
  }

  getAll(): Item[] {
    return this.items
  }

  getItem(id: number | string): Item | undefined {
    return this.items.find(item => item.id === id)
  }

  getChildren(parentId: number | string): Item[] {
    return this.items.filter(item => item.parent === parentId)
  }

  getAllChildren(parentId: number | string): Item[] {
    const result: Item[] = []
    const stack: (number | string)[] = [parentId]

    while (stack.length) {
      const currentId = stack.pop()!
      const children = this.getChildren(currentId)
      result.push(...children)
      for (const child of children) {
        stack.push(child.id)
      }
    }

    return result
  }

  getAllParents(childId: number | string): Item[] {
    const result: Item[] = []
    let currentItem = this.getItem(childId)

    while (currentItem && currentItem.parent !== undefined) {
      const parentItem = this.getItem(currentItem.parent)
      if (parentItem) {
        result.push(parentItem)
        currentItem = parentItem
      }
      else {
        break
      }
    }

    return result
  }

  addItem(item: Item): void {
    this.items.push(item)
  }

  removeItem(id: number | string): void {
    const allChildren = this.getAllChildren(id)
    const childIds = new Set(allChildren.map(child => child.id))
    this.items = this.items.filter(item => item.id !== id && !childIds.has(item.id))
  }

  updateItem(updatedItem: Item): void {
    const index = this.items.findIndex(item => item.id === updatedItem.id)
    if (index !== -1) {
      this.items[index] = updatedItem
    }
    else {
      throw new Error(`Item with id ${updatedItem.id} not found`)
    }
  }
}

export { TreeStore }
