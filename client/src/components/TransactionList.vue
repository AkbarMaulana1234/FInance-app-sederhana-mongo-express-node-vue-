<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold">Transactions</h2>
      <div class="text-sm text-gray-600">
        Total: {{ financeStore.transactions.length }} transactions
      </div>
    </div>

    <div v-if="financeStore.loading" class="text-center py-4">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <div v-else-if="financeStore.transactions.length === 0" class="text-center py-8 text-gray-500">
      No transactions found. Add your first transaction!
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="transaction in transactions"
        :key="transaction._id"
        class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
      >
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <h3 class="font-medium text-gray-900">{{ transaction.description }}</h3>
            <div class="flex items-center space-x-2 mt-1 text-sm text-gray-600">
              <span>{{ formatDate(transaction.date) }}</span>
              <span>•</span>
              <span
                :class="[
                  getCategoryTypeClass(transaction.categoryId) === 'income'
                    ? 'text-green-500'
                    : 'text-red-500',
                ]"
              >
                {{ getCategoryName(transaction.categoryId) }}
              </span>
            </div>
          </div>

          <div class="flex items-center space-x-2">
            <span
              :class="[
                'font-semibold text-lg',
                getCategoryTypeClass(transaction.categoryId) === 'income'
                  ? 'text-green-600'
                  : 'text-red-600',
              ]"
            >
              {{ getCategoryTypeClass(transaction.categoryId) === 'income' ? '+' : '-' }}Rp{{
                formatMoney(transaction.amount)
              }}
            </span>

            <button
              @click="
                editTransaction({
                  _id: transaction._id,
                  data: {
                    amount: transaction.amount,
                    date: transaction.date,
                    description: transaction.description,
                    categoryId: transaction.categoryId,
                  },
                })
              "
              class="text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
              title="Edit transaction"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>

            <button
              @click="deleteTransaction(transaction._id)"
              class="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
              title="Delete transaction"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
      <div class="bg-green-50 border border-green-200 rounded-lg p-4">
        <div class="text-green-800 font-semibold">Total Income</div>
        <div class="text-2xl font-bold text-green-600">
          Rp{{ formatMoney(financeStore.totalIncome) }}
        </div>
      </div>

      <div class="bg-red-50 border border-red-200 rounded-lg p-4">
        <div class="text-red-800 font-semibold">Total Expenses</div>
        <div class="text-2xl font-bold text-red-600">
          Rp{{ formatMoney(financeStore.totalExpenses) }}
        </div>
      </div>

      <div
        :class="[
          'border rounded-lg p-4',
          financeStore.netBalance >= 0
            ? 'bg-blue-50 border-blue-200'
            : 'bg-orange-50 border-orange-200',
        ]"
      >
        <div
          :class="[
            'font-semibold',
            financeStore.netBalance >= 0 ? 'text-blue-800' : 'text-orange-800',
          ]"
        >
          Net Balance
        </div>
        <div
          :class="[
            'text-2xl font-bold',
            financeStore.netBalance >= 0 ? 'text-blue-600' : 'text-orange-600',
          ]"
        >
          Rp{{ formatMoney(financeStore.netBalance) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useFinanceStore } from '../stores/finance'
import { storeToRefs } from 'pinia'

export default {
  name: 'TransactionList',

  setup(_) {
    const financeStore = useFinanceStore()
    const { transactions, dataEdit } = storeToRefs(financeStore)

    onMounted(async () => {
      await financeStore.gettransactionsToDay()
      console.log('transaction dari Pinia (via storeToRefs):', transactions)
    })
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    }

    function editTransaction(obj) {
      dataEdit.value = obj
    }

    const getCategoryTypeClass = (type) => {
      let typeName
      financeStore.categories.forEach((data) => {
        if (data._id == type) {
          typeName = data.type
        }
      })

      return typeName
    }

    const getCategoryName = (type) => {
      let typeName
      financeStore.categories.forEach((data) => {
        if (data._id == type) {
          typeName = data.type
        }
      })
      return typeName
    }

    const deleteTransaction = async (transactionId) => {
      if (confirm('Are you sure you want to delete this transaction?')) {
        await financeStore.deleteTransaction(transactionId)
      }
    }

    function formatMoney(num) {
      const isNegative = num < 0

      const absNum = Math.abs(num)

      const data = absNum.toString().split('').map(Number)
      let hasil = []

      data.reverse().forEach((e, i) => {
        if (i % 3 === 0 && i !== 0) {
          hasil.push('.')
        }
        hasil.push(e)
      })

      let formatted = hasil.reverse().join('')

      return isNegative ? '-' + formatted : formatted
    }

    // Contoh penggunaan:
    console.log(formatMoney(1234567)) // "1.234.567"
    console.log(formatMoney(-9876543)) // "-9.876.543"
    return {
      financeStore,
      formatDate,
      getCategoryTypeClass,
      getCategoryName,
      editTransaction,
      deleteTransaction,
      transactions,
      dataEdit,
      formatMoney,
    }
  },
}
</script>
