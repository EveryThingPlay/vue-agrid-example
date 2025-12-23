<script setup lang="ts">
import { reactive } from 'vue'

import TreeTable from './components/TreeTable.vue'
import { TreeStore } from './stores'

const items: Item[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

const itemsStore = reactive(
  new TreeStore(items),
)
</script>

<template>
  <main>
    <h1>Tree Store Example</h1>
    <div style="height:400px; width:600px">
      <TreeTable :items="itemsStore.items" />
    </div>
  </main>
</template>

<style scoped lang="scss">
h1 {
  color: #42b983;
}
</style>
