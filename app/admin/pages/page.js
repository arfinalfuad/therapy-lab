import React, { useState, useEffect } from 'react';

export default function AdminPagesPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPageSlug, setEditingPageSlug] = useState(null);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    metaTitle: '',
    metaDescription: '',
    heroHeading: '',
    heroSubtext: ''
  });

  const fetchPages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pages');
      const data = await res.json();
      if (data.success) {
        setPages(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch pages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleEdit = (page) => {
    setEditingPageSlug(page.slug);
    setFormData({
      slug: page.slug,
      title: page.title || '',
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      heroHeading: page.heroHeading || '',
      heroSubtext: page.heroSubtext || ''
    });
  };

  const handleDelete = async (slug) => {
    if (!confirm(`Are you sure you want to delete page /${slug}?`)) return;
    try {
      const res = await fetch(`/api/pages/${slug}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        if (editingPageSlug === slug) {
          setEditingPageSlug(null);
          setFormData({ slug: '', title: '', metaTitle: '', metaDescription: '', heroHeading: '', heroSubtext: '' });
        }
        fetchPages();
      }
    } catch (err) {
      console.error('Failed to delete page:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingPageSlug ? `/api/pages/${editingPageSlug}` : '/api/pages';
      const method = editingPageSlug ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        alert(editingPageSlug ? 'Page updated successfully!' : 'Page created successfully!');
        setEditingPageSlug(null);
        setFormData({ slug: '', title: '', metaTitle: '', metaDescription: '', heroHeading: '', heroSubtext: '' });
        fetchPages();
      }
    } catch (err) {
      console.error('Failed to save page:', err);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1>Admin - Dynamic CMS Pages Management</h1>
      <p style={{ color: '#666' }}>Fetch, edit, and delete dynamically generated landing pages from the database.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        {/* Form Column */}
        <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2>{editingPageSlug ? `Edit Page: /${editingPageSlug}` : 'Create New Dynamic Page'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Page Slug (URL Path)
              </label>
              <input
                type="text"
                required
                disabled={!!editingPageSlug}
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="e.g. autism-aba-therapy"
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Page Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. ABA Therapy Guide"
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Meta SEO Title
              </label>
              <input
                type="text"
                value={formData.metaTitle}
                onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Meta Description
              </label>
              <input
                type="text"
                value={formData.metaDescription}
                onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Hero Banner Heading
              </label>
              <input
                type="text"
                value={formData.heroHeading}
                onChange={(e) => setFormData({ ...formData, heroHeading: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="submit"
                style={{
                  background: '#0d9488',
                  color: '#fff',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {editingPageSlug ? 'Update Page' : 'Save & Publish Page'}
              </button>

              {editingPageSlug && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPageSlug(null);
                    setFormData({ slug: '', title: '', metaTitle: '', metaDescription: '', heroHeading: '', heroSubtext: '' });
                  }}
                  style={{
                    background: '#e2e8f0',
                    color: '#334155',
                    padding: '0.6rem 1rem',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List Column */}
        <div>
          <h2>Dynamic Pages List ({pages.length})</h2>
          {loading ? (
            <p>Loading pages...</p>
          ) : pages.length === 0 ? (
            <p>No dynamic pages created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pages.map((p) => (
                <div
                  key={p.slug}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.8rem', color: '#0d9488', fontWeight: 'bold' }}>/{p.slug}</span>
                    <h3 style={{ margin: '0.25rem 0', fontSize: '1rem' }}>{p.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>{p.metaTitle}</p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleEdit(p)}
                      style={{
                        padding: '0.4rem 0.8rem',
                        background: '#3b82f6',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.slug)}
                      style={{
                        padding: '0.4rem 0.8rem',
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
