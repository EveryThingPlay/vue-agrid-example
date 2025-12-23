<script setup lang="ts">
import type { CellClickedEvent, ColDef, GetRowIdParams, GridOptions, ValueGetterParams } from 'ag-grid-community'
import type { ComputedRef } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { computed } from 'vue'

const props = defineProps<{
  items: Item[]
}>()

const columnDefs: ComputedRef<ColDef<Item>[]> = computed(() => [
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
])

const gridOptions: ComputedRef<GridOptions<Item>> = computed(() => ({
  treeData: true,
  treeDataParentIdField: 'parent',

  defaultColDef: {
    sortable: false,
    resizable: true,
    suppressHeaderMenuButton: true,
  },
  autoGroupColumnDef: {
    headerName: 'Категория',
    valueGetter: (params: ValueGetterParams<Item>) => {
      const data = params.data
      return data && props.items.some(item => item.parent === data.id) ? 'Группа' : 'Элемент'
    },
  },
  getRowId: (params: GetRowIdParams<Item>) => {
    return String(params.data.id)
  },
  groupDefaultExpanded: -1,
  onCellClicked: (params: CellClickedEvent<Item>) => {
    const isParent = props.items.some(item => item.parent === params.data?.id)
    if (isParent && params.node) {
      params.node.setExpanded(!params.node.expanded)
    }
  },
}))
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
</template>

<style scoped>
.ag-theme-alpine {
  --ag-row-group-indent-size: 0px;
}
</style>
