class queryProducts {
    products = []
    query = {}
    constructor(products, query) {
        this.products = Array.isArray(products) ? products : []
        this.query = query || {}
    }

    removeDiacritics = (str = '') => String(str)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim()

    categoryQuery = () => {
        this.products = this.query.category
            ? this.products.filter(product => product.category === this.query.category)
            : this.products
        return this
    }

    ratingQuery = () => {
        if (this.query.rating) {
            const rating = parseInt(this.query.rating, 10)
            this.products = this.products.filter(product => Number(product.rating || 0) >= rating)
        }
        return this
    }

    searchQuery = () => {
        if (this.query.searchValue) {
            const searchValue = this.removeDiacritics(this.query.searchValue)
            this.products = this.products.filter(product => {
                const searchable = [
                    product.name,
                    product.category,
                    product.brand,
                    product.description,
                    ...(Array.isArray(product.tags) ? product.tags : [])
                ].map(this.removeDiacritics).join(' ')

                return searchable.includes(searchValue)
            })
        }
        return this
    }

    priceQuery = () => {
        const low = Number(this.query.lowPrice)
        const high = Number(this.query.highPrice)
        const hasLow = Number.isFinite(low) && low > 0
        const hasHigh = Number.isFinite(high) && high > 0

        if (hasLow || hasHigh) {
            this.products = this.products.filter(product => {
                const price = Number(product.price || 0)
                const lowOk = hasLow ? price >= low : true
                const highOk = hasHigh ? price <= high : true
                return lowOk && highOk
            })
        }
        return this
    }

    sortByPrice = () => {
        if (this.query.sortPrice === 'low-to-high') {
            this.products = [...this.products].sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
        }
        if (this.query.sortPrice === 'high-to-low') {
            this.products = [...this.products].sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
        }
        return this
    }

    sortByDiscount = () => {
        if (this.query.sortBy === 'discount') {
            this.products = [...this.products]
                .filter(product => Number(product.discount || 0) > 0)
                .sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))
        }
        return this
    }

    skip = () => {
        const pageNumber = Math.max(parseInt(this.query.pageNumber || 1, 10), 1)
        const parPage = Math.max(parseInt(this.query.parPage || 12, 10), 1)
        const skipPage = (pageNumber - 1) * parPage
        this.products = this.products.slice(skipPage)
        return this
    }

    limit = () => {
        const parPage = Math.max(parseInt(this.query.parPage || 12, 10), 1)
        this.products = this.products.slice(0, parPage)
        return this
    }

    getProducts = () => this.products

    countProducts = () => this.products.length
}

module.exports = queryProducts
