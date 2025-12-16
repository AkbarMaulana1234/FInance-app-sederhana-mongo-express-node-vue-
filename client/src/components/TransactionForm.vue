<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-xl font-semibold mb-4">
      {{ editingTransaction ? 'Edit Transaction' : 'Add New Transaction' }}
    </h2>

    <form @submit.prevent="submitTransaction" class="space-y-4">
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <input
          id="description"
          v-model="transactionForm.description"
          type="text"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter transaction description"
        />
      </div>

      <div>
        <label for="amount" class="block text-sm font-medium text-gray-700 mb-1"> Amount </label>
        <input
          id="amount"
          v-model="transactionForm.amount"
          type="number"
          step="0.01"
          min="0"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter amount"
        />
      </div>

      <div>
        <label for="date" class="block text-sm font-medium text-gray-700 mb-1"> Date </label>
        <input
          id="date"
          v-model="transactionForm.date"
          type="date"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label for="categoryId" class="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <div v-if="categories.length > 0">
          <select
            id="categoryId"
            v-model="transactionForm.categoryId"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select category</option>
            <option
              v-for="category in categories"
              :key="category._id"
              :value="category._id"
              data-id="{{ category._id }}"
            >
              {{ category.name }} ({{ category.type }})
            </option>
          </select>
        </div>
      </div>

      <div class="flex space-x-3">
        <button
          type="submit"
          @click="console.log(financeStore.transactions)"
          :disabled="financeStore.loading"
          class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {{ financeStore.loading ? 'Saving...' : !!dataEdit ? 'Update' : 'Add' }}
        </button>

        <button
          type="button"
          @click="cancelEdit"
          class="flex-1 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Cancel
        </button>
      </div>
    </form>

    <div
      v-if="financeStore.error"
      class="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded"
    >
      {{ financeStore.error }}
    </div>

    <div
      v-if="successMessage"
      class="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded"
    >
      {{ successMessage }}
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useFinanceStore } from '../stores/finance'

export default {
  name: 'TransactionForm',

  emits: ['transaction-saved', 'cancel-edit'],
  setup(props, { emit }) {
    const financeStore = useFinanceStore()

    const transactionForm = reactive({
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      categoryId: '',
    })

    const successMessage = ref('')
    const { categories, dataEdit } = storeToRefs(financeStore)

    onMounted(async () => {
      await financeStore.getCategory()
      console.log('Categories dari Pinia (via storeToRefs):', categories.value)
    })

    watch(dataEdit, (newVal) => {
      if (!!dataEdit.value) {
        transactionForm.amount = dataEdit.value.data.amount
        transactionForm.description = dataEdit.value.data.description
        transactionForm.date = dataEdit.value.data.date.slice(0, 10)
        transactionForm.categoryId = dataEdit.value.data.categoryId
      }
    })
    const submitTransaction = async () => {
      financeStore.clearError()
      successMessage.value = ''

      let result
      if (!!dataEdit.value) {
        result = await financeStore.updateTransaction(dataEdit.value._id, transactionForm)
      } else {
        result = await financeStore.addTransaction(transactionForm)
      }

      if (result.success) {
        successMessage.value = !!dataEdit.value
          ? 'Transaction updated successfully!'
          : 'Transaction added successfully!'
        dataEdit.value = null

        Object.assign(transactionForm, {
          description: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          categoryId: '',
        })
      }
    }
    function formatMoney(num) {
      const data = num.toString().split('').map(Number)
      let hasil = []
      data.reverse().forEach((e, i) => {
        if (i % 3 === 0 && i !== 0) {
          hasil.push('.')
        }
        hasil.push(e)
      })
      return hasil.reverse().join('')
    }
    return {
      financeStore,
      transactionForm,
      successMessage,
      categories,
      submitTransaction,
      dataEdit,
      formatMoney,
    }
  },
}
</script>
