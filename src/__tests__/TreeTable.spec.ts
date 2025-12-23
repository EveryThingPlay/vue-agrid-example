import type { AgGridVue } from 'ag-grid-vue3'
import { mount, shallowMount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TreeTable from '../components/TreeTable.vue'

describe('treeTable.vue', () => {
  let wrapper = shallowMount(TreeTable)
  const items = [
    { id: 1, label: 'Root 1' },
    { id: 2, parent: 1, label: 'Child 1.1' },
    { id: 3, parent: 1, label: 'Child 1.2' },
    { id: 4, parent: 2, label: 'Grandchild 1.1.1' },
    { id: 5, label: 'Root 2' },
  ]

  beforeEach(() => {
    wrapper = shallowMount(TreeTable, {
      props: { items },
      global: {
        // stub ag-grid to avoid rendering the actual grid
        stubs: { AgGridVue: true },
      },
    })
  })

  it('passes row-data to AgGridVue', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    expect(ag.exists()).toBe(true)
    expect(ag.props('rowData')).toStrictEqual(items)
  })

  it('exposes columnDefs with expected headers', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    const columnDefs = ag.props('columnDefs')
    expect(Array.isArray(columnDefs)).toBe(true)
    expect(columnDefs[0].headerName).toBe('№ п/п')
    expect(columnDefs[1].headerName).toBe('Наименование')
  })

  it('valueGetter for index returns rowIndex+1 or empty string', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    const columnDefs = ag.props('columnDefs')
    const idxGetter = columnDefs[0].valueGetter

    expect(idxGetter({ node: { rowIndex: 0 } })).toBe(1)
    expect(idxGetter({ node: undefined })).toBe('')
  })

  it('gridOptions.getRowId returns data.id', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    const gridOptions = ag.props('gridOptions')
    expect(gridOptions.getRowId({ data: { id: 123 } })).toBe(123)
  })

  it('autoGroupColumnDef.valueGetter returns "Группа" for parent rows and "Элемент" for leaves', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    const gridOptions = ag.props('gridOptions')
    const valGetter = gridOptions.autoGroupColumnDef.valueGetter

    // item 1 has children
    expect(valGetter({ data: { id: 1 } })).toBe('Группа')
    // item 4 has no children
    expect(valGetter({ data: { id: 4 } })).toBe('Элемент')
  })

  it('onCellClicked toggles node expansion only for parent items', () => {
    const ag = wrapper.findComponent({ name: 'AgGridVue' })
    const gridOptions = ag.props('gridOptions')

    const setExpanded = vi.fn()
    const node = { expanded: true, setExpanded }

    // clicking parent (id:1) should toggle
    gridOptions.onCellClicked({ data: { id: 1 }, node })
    expect(setExpanded).toHaveBeenCalledWith(false)

    setExpanded.mockReset()
    // clicking leaf (id:4) should not call setExpanded
    gridOptions.onCellClicked({ data: { id: 4 }, node })
    expect(setExpanded).not.toHaveBeenCalled()
  })

  it('renders items text in template', () => {
    // template includes {{ props.items }} so ensure it's rendered as text
    expect(wrapper.text()).toContain('Root 1')
    expect(wrapper.text()).toContain('Root 2')
  })
})
