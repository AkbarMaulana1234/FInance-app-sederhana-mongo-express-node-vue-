<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow-md p-6">
      <h2 class="text-xl font-semibold mb-4">Financial Report</h2>

      <div class="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 items-end">
        <div class="flex-1">
          <label for="month" class="block text-sm font-medium text-gray-700 mb-1"> Month </label>
          <select
            id="month"
            v-model="reportFilters.month"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="m in months" :key="m.value" :value="m.value">
              {{ m.label }}
            </option>
          </select>
        </div>

        <div class="flex-1">
          <label for="year" class="block text-sm font-medium text-gray-700 mb-1"> Year </label>
          <input
            id="year"
            v-model="reportFilters.year"
            type="number"
            min="2000"
            :max="currentYear"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          @click="fetchReport"
          :disabled="financeStore.loading"
          class="bg-blue-600 text-white py-2 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {{ financeStore.loading ? 'Loading...' : 'Generate Report' }}
        </button>
      </div>
    </div>

    <div
      v-if="financeStore.error"
      class="p-4 bg-red-100 border border-red-400 text-red-700 rounded"
    >
      {{ financeStore.error }}
    </div>

    <div v-if="financeStore.currentReport" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <div class="text-green-800 font-semibold">Total Income</div>
          <div class="text-2xl font-bold text-green-600">
            Rp{{ formatMoney(financeStore.currentReport.totalIncome) }}
          </div>
        </div>

        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="text-red-800 font-semibold">Total Expenses</div>
          <div class="text-2xl font-bold text-red-600">
            Rp{{ formatMoney(financeStore.currentReport.totalExpense) }}
          </div>
        </div>

        <div
          :class="[
            'border rounded-lg p-4',
            financeStore.currentReport.netProfit >= 0
              ? 'bg-blue-50 border-blue-200'
              : 'bg-orange-50 border-orange-200',
          ]"
        >
          <div
            :class="[
              'font-semibold',
              financeStore.currentReport.netProfit >= 0 ? 'text-blue-800' : 'text-orange-800',
            ]"
          >
            Net Profit
          </div>
          <div
            :class="[
              'text-2xl font-bold',
              financeStore.currentReport.netProfit >= 0 ? 'text-blue-600' : 'text-orange-600',
            ]"
          >
            Rp{{ formatMoney(financeStore.currentReport.netProfit) }}
          </div>
        </div>

        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div class="text-gray-800 font-semibold">Period</div>
          <div class="text-2xl font-bold text-gray-600">
            {{ formatPeriod(financeStore.currentReport.period) }}
          </div>
        </div>
      </div>

      <ChartComponent :report="financeStore.currentReport" />

      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-lg font-semibold mb-4">Transaction Details</h3>

        <div
          v-if="financeStore.currentReport.transactions.length === 0"
          class="text-center py-8 text-gray-500"
        >
          No transactions found for this period.
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="transaction in financeStore.currentReport.transactions"
            :key="transaction.transactionId"
            class="flex justify-between items-center py-3 border-b border-gray-200 last:border-b-0"
          >
            <div>
              <div class="font-medium text-gray-900">
                Transaction || {{ transaction.transactionId.description }}
              </div>
            </div>

            <div
              :class="[
                'font-semibold',
                transaction.amount >= 0 ? 'text-green-600' : 'text-red-600',
              ]"
            >
              {{ transaction.amount >= 0 ? '+' : '-' }}Rp{{
                formatMoney(Math.abs(transaction.amount))
              }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="!financeStore.loading" class="bg-white rounded-lg shadow-md p-6 text-center">
      <div class="text-gray-500 py-8">Select a month and year to generate a financial report.</div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useFinanceStore } from '../stores/finance'
import ChartComponent from './ChartComponent.vue'

export default {
  name: 'ReportView',
  components: {
    ChartComponent,
  },
  setup() {
    const financeStore = useFinanceStore()

    const currentYear = new Date().getFullYear()
    const months = [
      { value: '1', label: 'January' },
      { value: '2', label: 'February' },
      { value: '3', label: 'March' },
      { value: '4', label: 'April' },
      { value: '5', label: 'May' },
      { value: '6', label: 'June' },
      { value: '7', label: 'July' },
      { value: '8', label: 'August' },
      { value: '9', label: 'September' },
      { value: '10', label: 'October' },
      { value: '11', label: 'November' },
      { value: '12', label: 'December' },
    ]

    const reportFilters = reactive({
      month: (new Date().getMonth() + 1).toString(),
      year: currentYear,
    })

    onMounted(async () => {
      await fetchReport()
    })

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

    const fetchReport = async () => {
      await financeStore.fetchReport(reportFilters.month, reportFilters.year)
    }

    const formatPeriod = (period) => {
      if (!period) return ''
      const [year, month] = period.split('-')
      const monthName = months.find((m) => m.value === month)?.label
      return `${monthName} ${year}`
    }

    return {
      financeStore,
      currentYear,
      months,
      reportFilters,
      fetchReport,
      formatPeriod,
      formatMoney,
    }
  },
}
</script>
