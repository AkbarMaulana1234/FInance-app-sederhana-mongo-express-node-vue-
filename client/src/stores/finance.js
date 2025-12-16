import { defineStore } from 'pinia'
import axios from 'axios'

const API_BASE = 'http://localhost:3000'

export const useFinanceStore = defineStore('finance', {
  state: () => ({
    categories: [],
    transactions: [],
    dataEdit: null,
    currentReport: null,
    loading: false,
    error: null,
  }),

  actions: {
    async addCategory(categoryData) {
      try {
        this.loading = true
        const response = await axios.post(`${API_BASE}/Category`, categoryData)
        if (response.data.sukses) {
          this.categories.push(response.data.data)
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },
    async editTransaksi(transactionData) {
      try {
        this.loading = true
        const response = await axios.patch(`${API_BASE}/transaction`, transactionData)
        if (response.data.sukses) {
          this.transactions.forEach((data, index) => {
            if (data._id == transactionData._id) {
              data.amount = transactionData.amount
              data.date = transactionData.date
              data.description = transactionData.description
            }
          })
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },
    async gettransactionsToDay() {
      try {
        this.loading = true
        const response = await axios.get(`${API_BASE}/transaction`)
        console.log(response.data.data)
        if (response.data.sukses) {
          this.transactions = response.data.data
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },
    async getCategory() {
      try {
        this.loading = true
        const response = await axios.get(`${API_BASE}/Category`)
        if (response.data.sukses) {
          this.categories = response.data.data
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },
    async addTransaction(transactionData) {
      try {
        this.loading = true
        const response = await axios.post(`${API_BASE}/Transaction`, transactionData)
        if (response.data.sukses) {
          this.transactions.push(response.data.data)
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async updateTransaction(transactionId, updateData) {
      try {
        this.loading = true
        const response = await axios.patch(`${API_BASE}/Transaction`, {
          _id: transactionId,
          dataUpdate: updateData,
        })
        if (response.data.sukses) {
          const index = this.transactions.findIndex((t) => t._id === transactionId)
          if (index !== -1) {
            this.transactions[index] = { ...this.transactions[index], ...updateData }
          }
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async deleteTransaction(transactionId) {
      try {
        this.loading = true
        const response = await axios.delete(`${API_BASE}/Transaction/${transactionId}`)
        if (response.data.sukses) {
          this.transactions = this.transactions.filter((t) => t._id !== transactionId)
          return { success: true, data: response.data }
        } else {
          this.error = response.data.message
          return { success: false, error: response.data.message }
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async fetchReport(month, year) {
      try {
        this.loading = true
        const response = await axios.get(`${API_BASE}/Report`, {
          params: { month, year },
        })
        this.currentReport = response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    clearError() {
      this.error = null
    },
  },

  getters: {
    incomeTransactions: (state) =>
      state.transactions.filter((transaction) => {
        return state.categories.some((category) => {
          return category._id === transaction.categoryId && category.type === 'income'
        })
      }),
    expenseTransactions: (state) =>
      state.transactions.filter((transaction) => {
        return state.categories.some((category) => {
          return category._id === transaction.categoryId && category.type === 'expense'
        })
      }),
    totalIncome: (state) => state.incomeTransactions.reduce((sum, t) => sum + t.amount, 0),

    totalExpenses: (state) => state.expenseTransactions.reduce((sum, t) => sum + t.amount, 0),

    netBalance: (state) => state.totalIncome - state.totalExpenses,
  },
})
