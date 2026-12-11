// Each store registers its reset when its module loads, so sign-out can clear
// every loaded store without importing (and un-lazy-loading) all of them.
const resetters = new Set()

export function registerStoreReset(reset) {
  resetters.add(reset)
}

export function resetAllStores() {
  resetters.forEach((reset) => reset())
}
