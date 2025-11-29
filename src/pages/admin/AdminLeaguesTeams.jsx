import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../services/api';
import Loader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import ImageUpload from '../../components/admin/ImageUpload';
import { 
  Search, Plus, Trash2, Image as ImageIcon, 
  Trophy, Shield, X, MapPin, Edit 
} from 'lucide-react';

const AdminLeaguesTeams = () => {
  const [activeTab, setActiveTab] = useState('leagues');
  
  const [leagues, setLeagues] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentItemId, setCurrentItemId] = useState(null);
  const [formData, setFormData] = useState({ name: '', image: '', league: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leaguesRes, teamsRes] = await Promise.all([
        api.get('/leagues'),
        api.get('/teams')
      ]);
      setLeagues(leaguesRes.data);
      setTeams(teamsRes.data);
    } catch (err) {
      console.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    try {
      await api.delete(`/${type}s/${id}`);
      if (type === 'league') {
        setLeagues(prev => prev.filter(l => l._id !== id));
      } else {
        setTeams(prev => prev.filter(t => t._id !== id));
      }
    } catch (err) {
      alert(`Failed to delete ${type}.`);
    }
  };

  // Open modal for adding
  const openAddModal = () => {
    setModalMode('add');
    setCurrentItemId(null);
    setFormData({ 
      name: '', 
      image: '', 
      league: leagues.length > 0 ? leagues[0]._id : '' 
    });
    setIsModalOpen(true);
  };

  // Open modal for editing league
  const openEditLeagueModal = (league) => {
    setModalMode('edit');
    setCurrentItemId(league._id);
    setFormData({
      name: league.name,
      image: league.image,
      league: ''
    });
    setIsModalOpen(true);
  };

  // Open modal for editing team
  const openEditTeamModal = (team) => {
    setModalMode('edit');
    setCurrentItemId(team._id);
    setFormData({
      name: team.name,
      image: team.image,
      league: team.league?._id || team.league || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.image) {
      alert("Please add an image.");
      return;
    }

    setSaving(true);
    try {
      if (activeTab === 'leagues') {
        if (modalMode === 'add') {
          // Create new league
          const { data } = await api.post('/leagues', {
            name: formData.name,
            image: formData.image
          });
          setLeagues([...leagues, data]);
          alert('League Created!');
        } else {
          // Update existing league
          const { data } = await api.put(`/leagues/${currentItemId}`, {
            name: formData.name,
            image: formData.image
          });
          setLeagues(prev => prev.map(l => l._id === currentItemId ? data : l));
          alert('League Updated!');
        }
      } else {
        if (modalMode === 'add') {
          // Create new team
          const { data } = await api.post('/teams', {
            name: formData.name,
            image: formData.image,
            league: formData.league
          });
          setTeams([...teams, data]);
          alert('Team Created!');
        } else {
          // Update existing team
          const { data } = await api.put(`/teams/${currentItemId}`, {
            name: formData.name,
            image: formData.image,
            league: formData.league
          });
          setTeams(prev => prev.map(t => t._id === currentItemId ? data : t));
          alert('Team Updated!');
        }
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error:', err);
      alert(`Failed to ${modalMode} ${activeTab === 'leagues' ? 'league' : 'team'}.`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLayout><div className="h-[50vh] flex items-center justify-center"><Loader /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-1">Data Management</h1>
          <p className="text-gray-400 text-sm">Manage Leagues and Teams structure</p>
        </div>
        <Button variant="primary" onClick={openAddModal} className="flex items-center gap-2">
          <Plus size={18} /> Add New {activeTab === 'leagues' ? 'League' : 'Team'}
        </Button>
      </div>

      <div className="flex gap-4 border-b border-white/10 mb-8">
        <button 
          onClick={() => setActiveTab('leagues')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'leagues' ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-white'}`}
        >
          Leagues ({leagues.length})
        </button>
        <button 
          onClick={() => setActiveTab('teams')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'teams' ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-white'}`}
        >
          Teams ({teams.length})
        </button>
      </div>

      {/* LEAGUES GRID */}
      {activeTab === 'leagues' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {leagues.map(league => (
            <div key={league._id} className="bg-white/5 border border-white/10 p-6 rounded-sm flex flex-col items-center text-center group relative hover:bg-white/10 transition-colors">
              <div className="w-20 h-20 mb-4 p-2 bg-black border border-white/10 rounded-full flex items-center justify-center">
                {league.image ? (
                  <img 
                    src={league.image} 
                    alt={league.name} 
                    className="w-full h-full object-contain filter invert"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                ) : (
                  <Trophy className="text-gray-600" />
                )}
              </div>
              <h3 className="text-lg font-bold text-white uppercase">{league.name}</h3>
              
              {/* Action buttons */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button 
                  onClick={() => openEditLeagueModal(league)}
                  className="p-2 bg-blue-500/20 hover:bg-blue-500 text-blue-400 hover:text-white transition-colors rounded"
                  title="Edit league"
                >
                  <Edit size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(league._id, 'league')}
                  className="p-2 bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white transition-colors rounded"
                  title="Delete league"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TEAMS TABLE */}
      {activeTab === 'teams' && (
        <div className="bg-white/5 border border-white/10 rounded-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/40 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Logo</th>
                <th className="p-4">Team Name</th>
                <th className="p-4">League</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm text-gray-300">
              {teams.map(team => (
                <tr key={team._id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4">
                    <div className="w-10 h-10 bg-black p-1 border border-white/10 rounded-sm">
                      <img 
                        src={team.image} 
                        alt={team.name} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/100?text=No+Image';
                        }}
                      />
                    </div>
                  </td>
                  <td className="p-4 font-bold text-white">{team.name}</td>
                  <td className="p-4 text-xs uppercase text-gray-400">{team.league?.name || 'Unknown'}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openEditTeamModal(team)}
                        className="p-2 hover:bg-blue-500 text-gray-400 hover:text-white transition-colors rounded-full"
                        title="Edit team"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(team._id, 'team')}
                        className="p-2 hover:bg-red-500 text-gray-400 hover:text-white transition-colors rounded-full"
                        title="Delete team"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111] border border-white/20 w-full max-w-md p-6 rounded-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-oswald font-bold uppercase italic text-white">
                {modalMode === 'add' ? 'Add New' : 'Edit'} {activeTab === 'leagues' ? 'League' : 'Team'}
              </h2>
              <button onClick={() => setIsModalOpen(false)}>
                <X size={20} className="text-gray-500 hover:text-white transition-colors" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-400">Name</label>
                <Input 
                  placeholder={activeTab === 'leagues' ? "e.g. Premier League" : "e.g. Manchester City"}
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              
              {/* IMAGE UPLOAD */}
              <ImageUpload
                type={activeTab === 'leagues' ? 'league' : 'team'}
                multiple={false}
                value={formData.image}
                onChange={(image) => setFormData({...formData, image})}
                label={`${activeTab === 'leagues' ? 'League' : 'Team'} Image`}
                required={true}
              />

              {activeTab === 'teams' && (
                <div>
                  <label className="text-xs font-bold uppercase text-gray-400">Select League</label>
                  <select 
                    value={formData.league}
                    onChange={(e) => setFormData({...formData, league: e.target.value})}
                    className="w-full bg-black border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none"
                    required
                  >
                    <option value="" disabled>Choose League</option>
                    {leagues.map(l => (
                      <option key={l._id} value={l._id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  type="submit" 
                  className="flex-1" 
                  disabled={saving}
                >
                  {saving ? 'Saving...' : (modalMode === 'add' ? 'Create' : 'Update')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminLeaguesTeams;