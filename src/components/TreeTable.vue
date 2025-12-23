<script setup lang="ts">
import type { ColDef, GridOptions } from 'ag-grid-community'
import { AgGridVue } from 'ag-grid-vue3'

const props = defineProps<{
  items: Item[]
}>()

const columnDefs: ColDef<Item>[] = [
  {
    headerName: '№ п/п',
    valueGetter: (params) => {
      // Use the displayed row index (1-based)
      return params.node && typeof params.node.rowIndex === 'number' ? params.node.rowIndex + 1 : ''
    },
    width: 100,
    pinned: 'left',
  },
  {
    field: 'label',
    headerName: 'Наименование',
    flex: 1,
    resizable: false,
  },
]

const gridOptions: GridOptions<Item> = {
  treeData: true,
  treeDataParentIdField: 'parent',

  defaultColDef: {
    sortable: false,
    resizable: true,
    suppressHeaderMenuButton: true,
  },
  autoGroupColumnDef: {
    headerName: 'Категория',
    valueGetter: (params: any) => {
      const data = params.data
      return data && props.items.some(item => item.parent === data.id) ? 'Группа' : 'Элемент'
    },
  },
  getRowId: (params: any) => {
    return params.data.id
  },
  groupDefaultExpanded: -1,
  onCellClicked: (params: any) => {
    const isParent = props.items.some(item => item.parent === params.data.id)
    if (isParent && params.node) {
      params.node.setExpanded(!params.node.expanded)
    }
  },
}
</script>

<template>
  <AgGridVue
    class="ag-theme-alpine"
    style="width:100%; height:100%"
    :row-data="props.items"
    :column-defs="columnDefs"
    :grid-options="gridOptions"
    :animate-rows="true"
  />
  {{ props.items }}
</template>

<style scoped>
.ag-theme-alpine {
  --ag-row-group-indent-size: 0px;
}
</style>
