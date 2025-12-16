<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h3 class="text-lg font-semibold mb-4">Financial Overview</h3>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Pie Chart -->
      <div>
        <h4 class="font-medium text-gray-700 mb-3 text-center">Income vs Expenses</h4>
        <canvas ref="pieChartRef"></canvas>
      </div>

      <!-- Bar Chart -->
      <div>
        <h4 class="font-medium text-gray-700 mb-3 text-center">Profit Analysis</h4>
        <canvas ref="barChartRef"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import Chart from 'chart.js/auto'

export default {
  name: 'ChartComponent',
  props: {
    report: {
      type: Object,
      required: true,
    },
  },
  setup(props) {
    const pieChartRef = ref(null)
    const barChartRef = ref(null)
    let pieChart = null
    let barChart = null

    const createCharts = () => {
      // Destroy existing charts
      if (pieChart) pieChart.destroy()
      if (barChart) barChart.destroy()

      // Pie Chart for Income vs Expenses
      if (pieChartRef.value) {
        const ctx = pieChartRef.value.getContext('2d')
        pieChart = new Chart(ctx, {
          type: 'pie',
          data: {
            labels: ['Income', 'Expenses'],
            datasets: [
              {
                data: [
                  formatMoney(props.report.totalIncome),
                  formatMoney(props.report.totalExpense),
                ],
                backgroundColor: ['#10B981', '#EF4444'],
                borderColor: ['#059669', '#DC2626'],
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: {
                position: 'bottom',
              },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    const label = context.label || ''
                    const value = context.raw || 0
                    const total = context.dataset.data.reduce((a, b) => a + b, 0)
                    const percentage = Math.round((value / total) * 100)
                    return `${label}: Rp${value.toFixed(2)} (${percentage}%)`
                  },
                },
              },
            },
          },
        })
      }

      // Bar Chart for Profit Analysis
      if (barChartRef.value) {
        const ctx = barChartRef.value.getContext('2d')
        barChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Income', 'Expenses', 'Net Profit'],
            datasets: [
              {
                label: 'Amount (Rp)',
                data: [
                  formatMoney(props.report.totalIncome),
                  formatMoney(props.report.totalExpense),
                  formatMoney(props.report.netProfit),
                ],
                backgroundColor: [
                  '#10B981', // Green for income
                  '#EF4444', // Red for expenses
                  props.report.netProfit >= 0 ? '#3B82F6' : '#F59E0B', // Blue for profit, orange for loss
                ],
                borderColor: [
                  '#059669',
                  '#DC2626',
                  props.report.netProfit >= 0 ? '#1D4ED8' : '#D97706',
                ],
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function (value) {
                    return 'Rp' + formatMoney(value)
                  },
                },
              },
            },
            plugins: {
              tooltip: {
                callbacks: {
                  label: function (context) {
                    return `${context.dataset.label}: Rp${context.raw.toFixed(2)}`
                  },
                },
              },
            },
          },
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
    onMounted(() => {
      createCharts()
    })

    // Watch for report changes and update charts
    watch(
      () => props.report,
      () => {
        createCharts()
      },
      { deep: true },
    )

    return {
      pieChartRef,
      barChartRef,
    }
  },
}
</script>
