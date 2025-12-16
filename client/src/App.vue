<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="bg-blue-600 text-white shadow-lg">
      <div class="container mx-auto px-4 py-3">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold">Finance Report App</h1>
          <div class="space-x-4">
            <button
              @click="activeTab = 'categories'"
              :class="[
                'px-4 py-2 rounded transition',
                activeTab === 'categories' ? 'bg-blue-700' : 'hover:bg-blue-500',
              ]"
            >
              Categories
            </button>
            <button
              @click="activeTab = 'transactions'"
              :class="[
                'px-4 py-2 rounded transition',
                activeTab === 'transactions' ? 'bg-blue-700' : 'hover:bg-blue-500',
              ]"
            >
              Transactions
            </button>
            <button
              @click="activeTab = 'report'"
              :class="[
                'px-4 py-2 rounded transition',
                activeTab === 'report' ? 'bg-blue-700' : 'hover:bg-blue-500',
              ]"
            >
              Reports
            </button>
          </div>
        </div>
      </div>
    </nav>

    <main class="container mx-auto px-4 py-8">
      <div v-if="activeTab === 'categories'">
        <CategoryForm />
      </div>

      <div v-if="activeTab === 'transactions'">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-1">
            <TransactionForm />
          </div>
          <div class="lg:col-span-2">
            <TransactionList />
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'report'">
        <ReportView />
      </div>
    </main>
  </div>
</template>

<script>
import { ref } from 'vue'
import CategoryForm from './components/CategoryForm.vue'
import TransactionForm from './components/TransactionForm.vue'
import TransactionList from './components/TransactionList.vue'
import ReportView from './components/ReportView.vue'

export default {
  name: 'App',
  components: {
    CategoryForm,
    TransactionForm,
    TransactionList,
    ReportView,
  },
  setup() {
    const activeTab = ref('transactions')

    return {
      activeTab,
    }
  },
}
</script>
