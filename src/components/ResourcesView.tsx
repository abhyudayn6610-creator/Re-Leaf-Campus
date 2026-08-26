import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  BookOpen,
  Microscope,
  Tv,
  Armchair,
  PenTool,
  CheckCircle2,
  Clock,
  MapPin,
  Building,
  Plus,
  Coins,
  Share2,
  X,
  QrCode
} from 'lucide-react';
import { ResourceItem, ResourceCategory, ResourceReservation } from '../types';
import { fetchAiResourceMatch } from '../services/aiService';

interface ResourcesViewProps {
  resources: ResourceItem[];
  reservations: ResourceReservation[];
  onReserveResource: (reservation: ResourceReservation) => void;
  onAddResource: (newResource: ResourceItem) => void;
  userDepartment: string;
  userName?: string;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  resources,
  reservations,
  onReserveResource,
  onAddResource,
  userDepartment,
  userName = 'Abhyuday N',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [aiAdvice, setAiAdvice] = useState<string>(
    'AI Circular Economy Recommender: Reusing available campus equipment before submitting new purchase orders saves up to 80% in institutional budgets!'
  );
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  // Reserve Modal State
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [returnDays, setReturnDays] = useState(7);
  const [reservedSuccessPass, setReservedSuccessPass] = useState<ResourceReservation | null>(null);

  // Add Resource Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<ResourceCategory>('Books');
  const [newDept, setNewDept] = useState(userDepartment);
  const [newLocation, setNewLocation] = useState('Central Library, 2nd Floor');
  const [newOwner, setNewOwner] = useState(userName);
  const [newEstValue, setNewEstValue] = useState('1500');
  const [newDesc, setNewDesc] = useState('');
  const [addSuccessMsg, setAddSuccessMsg] = useState<string | null>(null);

  const categories: (ResourceCategory | 'All')[] = [
    'All',
    'Books',
    'Laboratory Equipment',
    'Electronics',
    'Furniture',
    'Stationery',
  ];

  const getCategoryIcon = (cat: ResourceCategory | 'All') => {
    switch (cat) {
      case 'Books':
        return <BookOpen className="w-4 h-4" />;
      case 'Laboratory Equipment':
        return <Microscope className="w-4 h-4" />;
      case 'Electronics':
        return <Tv className="w-4 h-4" />;
      case 'Furniture':
        return <Armchair className="w-4 h-4" />;
      case 'Stationery':
        return <PenTool className="w-4 h-4" />;
      default:
        return <Share2 className="w-4 h-4" />;
    }
  };

  const filteredResources = resources.filter((res) => {
    const matchesCategory = selectedCategory === 'All' || res.category === selectedCategory;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      res.title.toLowerCase().includes(term) ||
      res.category.toLowerCase().includes(term) ||
      res.department.toLowerCase().includes(term) ||
      res.location.toLowerCase().includes(term) ||
      res.ownerName.toLowerCase().includes(term) ||
      res.description.toLowerCase().includes(term) ||
      res.condition.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  const totalShared = resources.length;
  const totalMoneySaved = resources.reduce((sum, r) => sum + r.estimatedValueRs, 0);

  const handleSearchChange = async (query: string) => {
    setSearchTerm(query);
    if (query.trim().length > 2) {
      setIsLoadingAi(true);
      const advice = await fetchAiResourceMatch(query, selectedCategory, userDepartment);
      setAiAdvice(advice);
      setIsLoadingAi(false);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const confirmReservation = () => {
    if (!selectedResource) return;
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + returnDays);

    const reservation: ResourceReservation = {
      id: `resv-${Date.now()}`,
      resourceId: selectedResource.id,
      resourceTitle: selectedResource.title,
      category: selectedResource.category,
      reservedBy: userName || 'Abhyuday N',
      department: userDepartment,
      reservationDate: new Date().toISOString().split('T')[0],
      returnDate: returnDate.toISOString().split('T')[0],
      status: 'Active',
      qrCode: `RELAF-CJC-PASS-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    onReserveResource(reservation);
    setReservedSuccessPass(reservation);
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const parsedVal = parseInt(newEstValue, 10) || 1500;

    const item: ResourceItem = {
      id: `res-${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      condition: 'Like New',
      availability: 'Available',
      department: newDept.trim() || userDepartment,
      location: newLocation.trim() || 'Central Library',
      ownerName: newOwner.trim() || userName || 'Abhyuday N',
      contactEmail: 'contact@christjc.edu.in',
      description: newDesc.trim() || 'Available for campus sharing under SDG 12.',
      co2SavedKg: Math.round((parsedVal / 250) * 10) / 10 || 6.5,
      estimatedValueRs: parsedVal,
    };

    onAddResource(item);
    setIsAddModalOpen(false);
    setAddSuccessMsg(`"${item.title}" successfully added to CJC Circular Repository! +50 Green Points earned.`);
    setTimeout(() => setAddSuccessMsg(null), 5000);

    setNewTitle('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            SDG 12 • Circular Campus Repository
          </span>
          <h1 className="text-2xl font-extrabold text-white mt-1">AI Resource Matchmaker</h1>
          <p className="text-xs text-emerald-100/90 mt-1 max-w-lg">
            Share and borrow textbooks, lab oscilloscopes, electronics, and stationery across CHRIST Junior College departments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 p-3 rounded-2xl border border-white/10 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-300 block">Shared Items</span>
            <span className="text-lg font-black text-white">{totalShared} Units</span>
          </div>
          <div className="bg-white/10 p-3 rounded-2xl border border-white/10 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-300 block">Cost Saved</span>
            <span className="text-lg font-black text-emerald-400">₹{totalMoneySaved.toLocaleString()}</span>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold text-xs shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Share Resource</span>
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {addSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-center justify-between gap-3 shadow-sm animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-600 text-white">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold">{addSuccessMsg}</p>
              <p className="text-[11px] text-emerald-800">Your item is now visible to all CJC students and faculty under SDG 12 Circular Sharing.</p>
            </div>
          </div>
          <button onClick={() => setAddSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* AI Recommendation Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 shadow-sm flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-600 text-white flex-shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            AI Circular Economy Recommendation
          </span>
          <p className="text-xs sm:text-sm text-slate-800 font-medium mt-1 leading-relaxed">
            {aiAdvice}
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        {/* Search Bar with Quick Add Button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search equipment, textbooks, lab instruments, department, location..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-11 pr-24 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition-all"
            />
            {/* Clear button and AI indicator inside search input */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {isLoadingAi && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold animate-pulse">
                  <Sparkles className="w-3 h-3 text-emerald-600 animate-spin" />
                  Matching...
                </span>
              )}
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  title="Clear search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          <button
            id="share-resource-search-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex-shrink-0"
            title="List a new book, lab equipment, or electronics"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Resource</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {getCategoryIcon(cat)}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Real-time Search Results Summary Indicator */}
        {(searchTerm.trim() || selectedCategory !== 'All') && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs animate-fadeIn">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-slate-800">
                Found {filteredResources.length} {filteredResources.length === 1 ? 'item' : 'items'}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-emerald-700 font-bold">
                {filteredResources.filter((r) => r.availability === 'Available').length} Available
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-amber-700 font-bold">
                {filteredResources.filter((r) => r.availability === 'Reserved').length} Currently Reserved
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {searchTerm.trim() && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-[11px]">
                  "{searchTerm.trim()}"
                  <button onClick={handleClearSearch} className="hover:text-emerald-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 font-bold text-[11px]">
                  {selectedCategory}
                  <button onClick={() => setSelectedCategory('All')} className="hover:text-slate-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline ml-1"
              >
                Reset All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Resource Cards Grid */}
      {filteredResources.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-slate-200/80 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">No resources found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Be the first student or faculty member to share this item with the CHRIST Junior College campus!
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add & Share a Resource Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((item) => {
          const isAvailable = item.availability === 'Available';
          return (
            <div
              key={item.id}
              className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
                      {getCategoryIcon(item.category)}
                    </div>
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isAvailable
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.availability === 'Reserved'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.availability}
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900 leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>

                <div className="space-y-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.department}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 block uppercase">Est. Value</span>
                  <span className="text-xs font-extrabold text-emerald-700">₹{item.estimatedValueRs.toLocaleString()}</span>
                </div>

                <button
                  disabled={!isAvailable}
                  onClick={() => {
                    setSelectedResource(item);
                    setReservedSuccessPass(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    isAvailable
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isAvailable ? 'Reserve Resource' : 'In Use'}
                </button>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Reserve Resource Modal */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl p-6 space-y-5">
            {!reservedSuccessPass ? (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Reserve Campus Resource</h3>
                  <button onClick={() => setSelectedResource(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-bold text-sm text-slate-900">{selectedResource.title}</p>
                  <p className="text-xs text-slate-600">{selectedResource.department} • {selectedResource.location}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Reservation Duration (Days)
                  </label>
                  <select
                    value={returnDays}
                    onChange={(e) => setReturnDays(Number(e.target.value))}
                    className="w-full p-3 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={3}>3 Days (Quick Lab/Exam Prep)</option>
                    <option value={7}>7 Days (1 Week Standard Borrow)</option>
                    <option value={14}>14 Days (2 Weeks Project Duration)</option>
                  </select>
                </div>

                <button
                  onClick={confirmReservation}
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all"
                >
                  Confirm Reservation Pass
                </button>
              </>
            ) : (
              <div className="text-center space-y-4 py-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Resource Reserved!</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Show this pass at {selectedResource.location}</p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pass Code:</span>
                    <span className="font-mono font-bold text-emerald-900">{reservedSuccessPass.qrCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reserved For:</span>
                    <span className="font-semibold text-slate-800">{reservedSuccessPass.reservedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Return By:</span>
                    <span className="font-semibold text-slate-800">{reservedSuccessPass.returnDate}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedResource(null)}
                  className="w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Share Resource Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  +50 Green Points Incentive
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">Share Campus Resource</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResource} className="space-y-3.5 text-xs overflow-y-auto pr-1 flex-1">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Resource / Equipment Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Fundamentals of Physics Halliday & Resnick 10th Ed"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as ResourceCategory)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Books">Books & Textbooks</option>
                    <option value="Laboratory Equipment">Laboratory Equipment</option>
                    <option value="Electronics">Electronics & Cables</option>
                    <option value="Furniture">Furniture & Study Desks</option>
                    <option value="Stationery">Stationery & Art Supplies</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Department / Faculty</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Department of Physics"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Owner / Listed By</label>
                  <input
                    type="text"
                    required
                    placeholder="Your Name / Reg No"
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Est. Monetary Value (₹)</label>
                  <input
                    type="number"
                    required
                    min="100"
                    step="100"
                    placeholder="e.g. 1200"
                    value={newEstValue}
                    onChange={(e) => setNewEstValue(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pickup Room / Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Central Library Desk / Physics Lab Room 302"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description & Condition Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. In excellent condition, no missing pages or markings. Free to borrow for exam prep!"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-emerald-700" />
                  <span className="text-[11px] font-bold text-emerald-900">Posting Award</span>
                </div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-200/80 px-2 py-0.5 rounded-lg">
                  +50 Green Points
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Resource to CJC Circular Repository</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
