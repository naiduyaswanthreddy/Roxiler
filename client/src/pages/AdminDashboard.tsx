import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

const StatCard: React.FC<{ title: string; value: number; icon: string; color: string; gradient: string }> = ({ title, value, icon, color, gradient }) => (
  <div className="bg-white rounded-2xl p-6 shadow-soft border border-surface-100 hover:shadow-card transition-all duration-300">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-surface-500">{title}</p>
        <p className={`text-3xl font-bold mt-2 ${color}`}>{value.toLocaleString()}</p>
      </div>
      <div className={`w-14 h-14 rounded-2xl ${gradient} flex items-center justify-center shadow-soft`}>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
      active
        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-soft'
        : 'bg-white text-surface-600 hover:bg-surface-50 border border-surface-200'
    }`}
  >
    {children}
  </button>
);

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'stores'>('dashboard');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await adminApi.getDashboard();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-surface-900">Admin Dashboard</h1>
          <p className="text-surface-500 mt-1">Manage your platform statistics and resources</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Users" value={stats.totalUsers} icon="👥" color="text-primary-600" gradient="bg-gradient-to-br from-primary-100 to-primary-200" />
        <StatCard title="Total Stores" value={stats.totalStores} icon="🏪" color="text-green-600" gradient="bg-gradient-to-br from-green-100 to-green-200" />
        <StatCard title="Total Ratings" value={stats.totalRatings} icon="⭐" color="text-accent-600" gradient="bg-gradient-to-br from-accent-100 to-accent-200" />
      </div>

      <div className="flex flex-wrap gap-3">
        <TabButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
          Overview
        </TabButton>
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')}>
          Users
        </TabButton>
        <TabButton active={activeTab === 'stores'} onClick={() => setActiveTab('stores')}>
          Stores
        </TabButton>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-surface-100">
        {activeTab === 'dashboard' && <DashboardOverview stats={stats} />}
        {activeTab === 'users' && <UsersList />}
        {activeTab === 'stores' && <StoresList />}
      </div>
    </div>
  );
};

const DashboardOverview: React.FC<{ stats: Stats }> = ({ stats }) => (
  <div className="p-8">
    <h2 className="text-xl font-semibold text-surface-900 mb-6">Platform Overview</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6 border border-primary-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center text-white text-xl">👥</div>
          <div>
            <p className="text-primary-600 font-medium">Total Users</p>
            <p className="text-2xl font-bold text-primary-900">{stats.totalUsers}</p>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white text-xl">🏪</div>
          <div>
            <p className="text-green-600 font-medium">Registered Stores</p>
            <p className="text-2xl font-bold text-green-900">{stats.totalStores}</p>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center text-white text-xl">⭐</div>
          <div>
            <p className="text-yellow-600 font-medium">Total Ratings</p>
            <p className="text-2xl font-bold text-yellow-900">{stats.totalRatings}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const UsersList: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getUsers({ search, filterRole: roleFilter || undefined });
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    const styles = {
      ADMIN: 'bg-gradient-to-r from-red-500 to-red-600 text-white',
      USER: 'bg-gradient-to-r from-primary-500 to-primary-600 text-white',
      STORE_OWNER: 'bg-gradient-to-r from-green-500 to-green-600 text-white',
    };
    const labels = { ADMIN: 'Admin', USER: 'User', STORE_OWNER: 'Store Owner' };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[role as keyof typeof styles]}`}>
        {labels[role as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by name, email, address..."
            className="w-full pl-12 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-soft hover:shadow-glow transition-all"
        >
          + Add User
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200">
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Name</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Email</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Address</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b border-surface-100 hover:bg-surface-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-surface-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-surface-600">{user.email}</td>
                  <td className="py-4 px-4 text-surface-600 max-w-xs truncate">{user.address}</td>
                  <td className="py-4 px-4">{getRoleBadge(user.role)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-surface-500">No users found</div>
          )}
        </div>
      )}
    </div>
  );
};

const StoresList: React.FC = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadStores();
  }, [search]);

  const loadStores = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getStores({ search });
      setStores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by name, email, address..."
            className="w-full pl-12 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium shadow-soft hover:shadow-glow transition-all">
          + Add Store
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200">
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Store Name</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Email</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Address</th>
                <th className="text-left py-4 px-4 font-semibold text-surface-700">Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map(store => (
                <tr key={store.id} className="border-b border-surface-100 hover:bg-surface-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <span className="font-medium text-surface-900">{store.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-surface-600">{store.email}</td>
                  <td className="py-4 px-4 text-surface-600 max-w-xs truncate">{store.address}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="font-medium text-surface-900">{store.rating || 'N/A'}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stores.length === 0 && (
            <div className="text-center py-12 text-surface-500">No stores found</div>
          )}
        </div>
      )}
    </div>
  );
};