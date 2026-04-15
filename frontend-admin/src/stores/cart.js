import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const items = ref(JSON.parse(localStorage.getItem('cart') || '[]'))
  const buyNowItem = ref(null)

  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const selectedItems = computed(() =>
    items.value.filter(item => item.selected)
  )

  const selectedTotalPrice = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const selectedCount = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const isAllSelected = computed(() =>
    items.value.length > 0 && items.value.every(item => item.selected)
  )

  function saveToStorage() {
    localStorage.setItem('cart', JSON.stringify(items.value))
  }

  function addItem(product, quantity = 1) {
    const existingItem = items.value.find(
      item => item.id === product.id && item.spec === product.spec
    )

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      items.value.push({
        ...product,
        quantity,
        selected: true
      })
    }
    saveToStorage()
  }

  function removeItem(id, spec) {
    const index = items.value.findIndex(
      item => item.id === id && item.spec === spec
    )
    if (index > -1) {
      items.value.splice(index, 1)
      saveToStorage()
    }
  }

  function updateQuantity(id, spec, quantity) {
    const item = items.value.find(
      item => item.id === id && item.spec === spec
    )
    if (item) {
      item.quantity = Math.max(1, quantity)
      saveToStorage()
    }
  }

  function toggleSelect(id, spec) {
    const item = items.value.find(
      item => item.id === id && item.spec === spec
    )
    if (item) {
      item.selected = !item.selected
      saveToStorage()
    }
  }

  function toggleSelectAll() {
    const newValue = !isAllSelected.value
    items.value.forEach(item => {
      item.selected = newValue
    })
    saveToStorage()
  }

  function clearCart() {
    items.value = []
    saveToStorage()
  }

  function clearSelected() {
    items.value = items.value.filter(item => !item.selected)
    saveToStorage()
  }

  function selectOnly(id, spec) {
    items.value.forEach(item => {
      item.selected = (item.id === id && item.spec === spec)
    })
    saveToStorage()
  }

  // 立即购买：不加入购物车，直接创建临时结算商品
  function setBuyNowItem(product, quantity = 1) {
    buyNowItem.value = {
      ...product,
      quantity,
      selected: true
    }
  }

  // 获取要结算的商品：优先取立即购买的商品，其次是购物车选中的商品
  const checkoutItems = computed(() => {
    if (buyNowItem.value) {
      return [buyNowItem.value]
    }
    return selectedItems.value
  })

  // 结算完成后清空立即购买商品
  function clearBuyNowItem() {
    buyNowItem.value = null
  }

  return {
    items,
    totalCount,
    totalPrice,
    selectedItems,
    selectedTotalPrice,
    selectedCount,
    isAllSelected,
    buyNowItem,
    checkoutItems,
    addItem,
    removeItem,
    updateQuantity,
    toggleSelect,
    toggleSelectAll,
    clearCart,
    clearSelected,
    selectOnly,
    setBuyNowItem,
    clearBuyNowItem
  }
})
