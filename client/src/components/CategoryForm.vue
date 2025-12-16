<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-xl font-semibold mb-4">Add New Category</h2>

    <form @submit.prevent="submitCategory" class="space-y-4">
      <div>
        <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
          Category Name
        </label>
        <input
          id="name"
          v-model="categoryForm.name"
          type="text"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter category name"
        />
      </div>

      <div>
        <label for="type" class="block text-sm font-medium text-gray-700 mb-1"> Type </label>
        <select
          id="type"
          v-model="categoryForm.type"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select type</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div>
        <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          v-model="categoryForm.description"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter category description"
        ></textarea>
      </div>

      <button
        type="submit"
        :disabled="financeStore.loading"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      >
        {{ financeStore.loading ? 'Adding...' : 'Add Category' }}
      </button>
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
import { ref, reactive } from 'vue'
import { useFinanceStore } from '../stores/finance'

export default {
  name: 'CategoryForm',
  setup() {
    const financeStore = useFinanceStore()

    const categoryForm = reactive({
      name: '',
      type: '',
      description: '',
    })

    const successMessage = ref('')

    const submitCategory = async () => {
      financeStore.clearError()
      successMessage.value = ''

      const result = await financeStore.addCategory(categoryForm)

      if (result.success) {
        successMessage.value = 'Category added successfully!'

        Object.assign(categoryForm, {
          name: '',
          type: '',
          description: '',
        })
      }
    }

    return {
      financeStore,
      categoryForm,
      successMessage,
      submitCategory,
    }
  },
}
</script>
