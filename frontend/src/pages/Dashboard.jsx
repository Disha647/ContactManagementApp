import { useState, useEffect, useCallback } from 'react';
import { Star, Phone, User as UserIcon, Trash2, Edit } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({ name: '', phone: '', isFavorite: false });
  const [editingId, setEditingId] = useState(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt'); // or 'nameAsc'

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      let query = `?sortBy=${sortBy}`;
      if (search) query += `&search=${search}`;
      if (showFavoritesOnly) query += `&favorites=true`;
      
      const { data } = await api.get(`/contacts${query}`);
      setContacts(data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  }, [search, showFavoritesOnly, sortBy]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    
    try {
      if (editingId) {
        await api.put(`/contacts/${editingId}`, formData);
        setEditingId(null);
      } else {
        await api.post('/contacts', formData);
      }
      setFormData({ name: '', phone: '', isFavorite: false });
      fetchContacts();
    } catch (error) {
      console.error('Error saving contact:', error);
    }
  };

  const handleEdit = (contact) => {
    setFormData({ 
      name: contact.name, 
      phone: contact.phone, 
      isFavorite: contact.isFavorite 
    });
    setEditingId(contact._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await api.delete(`/contacts/${id}`);
        fetchContacts();
      } catch (error) {
        console.error('Error deleting contact:', error);
      }
    }
  };

  const toggleFavorite = async (contact) => {
    try {
      await api.put(`/contacts/${contact._id}`, {
        ...contact,
        isFavorite: !contact.isFavorite
      });
      fetchContacts();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in" style={{ minHeight: 'calc(100vh - 8rem)' }}>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Form */}
        <div className="card h-max">
          <h2 className="text-xl font-bold mb-4 text-indigo-600">
            {editingId ? 'Edit Contact' : 'Add New Contact'}
          </h2>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="flex items-center gap-2">
                <UserIcon size={18} className="text-gray-400" />
                <input
                  type="text"
                  className="input-field"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="flex items-center gap-2">
                <Phone size={18} className="text-gray-400" />
                <input
                  type="text"
                  className="input-field"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <label className="checkbox-label mb-2">
              <input
                type="checkbox"
                checked={formData.isFavorite}
                onChange={(e) => setFormData({...formData, isFavorite: e.target.checked})}
              />
              <span className="text-sm font-medium">Mark as Favorite</span>
            </label>

            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary flex-1">
                {editingId ? 'Update Contact' : 'Save Contact'}
              </button>
              {editingId && (
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingId(null);
                    setFormData({ name: '', phone: '', isFavorite: false });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: List & Filters */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          {/* Filters Bar */}
          <div className="card flex flex-col sm:flex-row gap-4 justify-between items-center py-4">
            <input 
              type="text" 
              placeholder="Search contacts..." 
              className="input-field max-w-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            
            <div className="flex gap-4 items-center">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={showFavoritesOnly}
                  onChange={() => setShowFavoritesOnly(!showFavoritesOnly)}
                />
                Favorites Only
              </label>
              
              <select 
                className="input-field w-auto"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Recently Added</option>
                <option value="nameAsc">A - Z</option>
                <option value="nameDesc">Z - A</option>
              </select>
            </div>
          </div>

          {/* Contact List */}
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading contacts...</div>
          ) : contacts.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">
              No contacts found. Try adding one or adjusting filters!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contacts.map((contact) => (
                <div key={contact._id} className="card p-4 flex flex-col justify-between hover:border-indigo-200 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{contact.name}</h3>
                      <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                        <Phone size={14} /> {contact.phone}
                      </p>
                    </div>
                    <button 
                      className={`btn-icon ${contact.isFavorite ? 'text-yellow-500' : 'text-gray-300'}`}
                      onClick={() => toggleFavorite(contact)}
                    >
                      <Star size={20} fill={contact.isFavorite ? "currentColor" : "none"} />
                    </button>
                  </div>
                  
                  <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button 
                      className="btn-icon text-gray-500 hover:text-indigo-600"
                      onClick={() => handleEdit(contact)}
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      className="btn-icon text-gray-500 hover:text-red-500"
                      onClick={() => handleDelete(contact._id)}
                    >
                      <Trash2 size={16} />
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
};

export default Dashboard;
