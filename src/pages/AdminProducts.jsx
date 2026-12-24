
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const emptyForm = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  image_url: '',
  stock: '',
  is_active: true,
}

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchData() {
    setLoading(true)
    setError('')

    const [productResult, categoryResult] = await Promise.all([
      supabase.from('products')
        .select('*')
        .order('id', { ascending: false }),

      supabase.from('categories')
        .select('*')
        .order('id', { ascending: true }),
    ])

    if (productResult.error || categoryResult.error) {
      setError(
        productResult.error?.message ||
        categoryResult.error?.message
      )
    } else {
      setProducts(productResult.data || [])
      setCategories(categoryResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function editProduct(product) {
    setEditingId(product.id)

    setForm({
      category_id: String(product.category_id),
      name: product.name || '',
      description: product.description || '',
      price: String(product.price),
      image_url: product.image_url || '',
      stock: String(product.stock),
      is_active: product.is_active,
    })

    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    const price = Number(form.price)
    const stock = Number(form.stock)

    if (!form.category_id || !form.name.trim()) {
      setError('Category and product name are required.')
      return
    }

    if (!Number.isFinite(price) || price < 0) {
      setError('Enter a valid price.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError('Stock must be a whole number, 0 or more.')
      return
    }

    setSaving(true)

    const { data, error } = await supabase.rpc(
      'admin_manage_products',
      {
        p_action: editingId ? 'update' : 'add',
        p_product_id: editingId,
        p_category_id: Number(form.category_id),
        p_name: form.name.trim(),
        p_description: form.description.trim(),
        p_price: price,
        p_image_url: form.image_url.trim(),
        p_stock: stock,
        p_is_active: form.is_active,
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setMessage(
        editingId
          ? 'Product updated successfully!'
          : `Product added successfully! ID: ${data}`
      )

      setForm(emptyForm)
      setEditingId(null)
      await fetchData()
    }

    setSaving(false)
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    const { error } = await supabase.rpc(
      'admin_manage_products',
      {
        p_action: 'delete',
        p_product_id: product.id,
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setMessage('Product deleted successfully!')
      await fetchData()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold">
          Product Management
        </h1>

        <p className="mb-8 text-gray-500">
          Add, edit and delete ShopEase products.
        </p>

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-xl border bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <div>
              <label className="mb-1 block text-sm font-medium">
                Product Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border p-3"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Category
              </label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border p-3"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Stock
              </label>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                step="1"
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">
                Image URL
              </label>
              <input
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="3"
                className="w-full rounded-lg border p-3"
                placeholder="Describe the product..."
              />
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
              />
              Active Product
            </label>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border px-6 py-3"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <h2 className="mb-4 text-xl font-semibold">
          All Products ({products.length})
        </h2>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full min-w-212.5 text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Active</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t">
                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </td>

                    <td className="p-4">
                      {product.stock}
                    </td>

                    <td className="p-4">
                      {product.is_active ? 'Yes' : 'No'}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editProduct(product)}
                          className="rounded bg-blue-100 px-3 py-2 text-blue-700"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteProduct(product)}
                          className="rounded bg-red-100 px-3 py-2 text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminProducts
