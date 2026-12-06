import { useEffect, useState } from 'react'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import PageBackground from './components/layout/PageBackground'
import Hero from './components/sections/Hero'
import Collections from './components/sections/Collections'
import Catalog from './components/sections/Catalog'
import About from './components/sections/About'
import Location from './components/sections/Location'
import Payments from './components/sections/Payments'
import Contact from './components/sections/Contact'
import CheckoutPage from './components/sections/CheckoutPage'
import ProductPage from './components/sections/ProductPage'
import CollectionPage from './components/sections/CollectionPage'
import { findCategory } from './lib/collections'
import { getCatalog } from './lib/catalog'

export default function App() {
  const [query, setQuery] = useState('')

  const [collection, setCollection] = useState(null) // categoría abierta, o null
  const [product, setProduct] = useState(null) // ficha abierta, o null
  const openProduct = (p) => setProduct(p)
  const [checkout, setCheckout] = useState(false) // pantalla de pedido

  // Una categoría del menú abre su página; cualquier otra búsqueda filtra el catálogo y baja hasta él.
  const handleSearch = (q) => {
    let category = findCategory(q)
    // Las tarjetas grandes de la portada ("perfume" / "reloj") abren la página "Todos los perfumes / relojes".
    if (!category && (q === 'perfume' || q === 'reloj')) {
      const group = getCatalog().menu[q === 'perfume' ? 0 : 1]
      if (group) {
        const item = group.items.find((i) => /^todos/i.test(i.label)) ?? { label: q === 'perfume' ? 'Todos los perfumes' : 'Todos los relojes', query: q }
        category = { group, item }
      }
    }
    setProduct(null)
    setCheckout(false)
    if (category) {
      setCollection(category)
      return
    }
    setCollection(null)
    setQuery(q)
    setTimeout(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }), 0)
  }

  // Estando en una categoría, los enlaces de la barra (#catalogo, #contacto…) vuelven al inicio y bajan a su sección.
  useEffect(() => {
    if (!collection && !product && !checkout) return undefined
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]')
      if (!link) return
      const id = link.getAttribute('href').slice(1)
      e.preventDefault()
      setCollection(null)
      setProduct(null)
      setCheckout(false)
      setTimeout(() => (id ? document.getElementById(id) : document.body)?.scrollIntoView(), 0)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [collection, product, checkout])

  // Desde una ficha vuelve a la categoría (o al catálogo); desde una categoría, a Colecciones.
  const backFromProduct = () => {
    setProduct(null)
    if (!collection) setTimeout(() => document.getElementById('catalogo')?.scrollIntoView(), 0)
  }

  const backToCollections = () => {
    setCollection(null)
    setTimeout(() => document.getElementById('colecciones')?.scrollIntoView(), 0)
  }

  return (
    <>
      <PageBackground />
      <Navbar onSearch={handleSearch} onCheckout={() => setCheckout(true)} />
      {checkout && <CheckoutPage onBack={() => setCheckout(false)} />}
      {!checkout && product && <ProductPage key={product.id} product={product} onBack={backFromProduct} onOpen={openProduct} />}
      {!checkout && collection && !product && (
        <CollectionPage
          category={collection}
          onSelect={(q) => setCollection(findCategory(q))}
          onBack={backToCollections}
          onOpen={openProduct}
        />
      )}
      <main hidden={Boolean(collection || product || checkout)}>
        <Hero />
        <Collections onPick={handleSearch} />
        <Catalog key={query} query={query} onClearQuery={() => setQuery('')} onOpen={openProduct} />
        <About />
        <Payments />
        <Contact />
        <Location />
      </main>
      <Footer />
    </>
  )
}
