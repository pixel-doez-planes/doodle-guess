import React, { useState, useMemo, useEffect } from 'react';
import { Database, MapPin, Wrench, CheckCircle, AlertCircle, Edit, Trash2, Plus, RefreshCw, User } from 'lucide-react';
import { Machine } from '../../types';
import { machinesAPI, usersAPI } from '../../services/api';
import { formatDate } from '../../utils/dateUtils';
import { useModal } from '../../hooks/useModal';
import Modal from '../common/Modal';
import Pagination from '../common/Pagination';

interface MachinesListProps {
  machines: Machine[];
  onDataUpdate: () => void;
  userRole: string;
}

const MachinesList: React.FC<MachinesListProps> = ({ machines, onDataUpdate, userRole }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const { modal, showSuccess, showError, hideModal } = useModal();

  // Load technicians
  useEffect(() => {
    loadTechnicians();
  }, []);

  const loadTechnicians = async () => {
    try {
      const data = await usersAPI.getAll();
      const technicianUsers = data.filter(user => user.role === 'technician' && user.is_active);
      setTechnicians(technicianUsers);
    } catch (error) {
      console.error('Error loading technicians:', error);
    }
  };

  const [newMachine, setNewMachine] = useState({
    id: '',
    location: '',
    lat: '',
    lng: '',
    status: 'repaired',
    assigned_technician: '',
    notes: ''
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Pagination logic
  const totalPages = Math.ceil(machines.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMachines = machines.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const getStatusBadge = (status: string) => {
    if (status === 'maintenance') {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <AlertCircle className="h-3 w-3 mr-1" />
          За ремонт
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        Отремонтирана
      </span>
    );
  };

  const handleAddMachine = () => {
    setNewMachine({
      id: '',
      location: '',
      lat: '',
      lng: '',
      status: 'repaired',
      assigned_technician: '',
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleEditMachine = (machine: Machine) => {
    setSelectedMachine(machine);
    setNewMachine({
      id: machine.id,
      location: machine.location,
      lat: machine.lat.toString(),
      lng: machine.lng.toString(),
      status: machine.status,
      assigned_technician: machine.assignedTechnician || '',
      notes: machine.notes || ''
    });
    setShowEditModal(true);
  };

  const handleDeleteMachine = (machine: Machine) => {
    setSelectedMachine(machine);
    setShowDeleteModal(true);
  };

  const handleAssignTechnician = async (machineId: string, technicianName: string) => {
    setIsLoading(true);
    try {
      await machinesAPI.update(machineId, { assigned_technician: technicianName });
      await onDataUpdate();
      showSuccess('Техникът е успешно назначен!');
    } catch (error) {
      console.error('Error assigning technician:', error);
      showError('Грешка при назначаване на техник!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMachine.id.trim() || !newMachine.location.trim()) return;

    setIsLoading(true);
    try {
      const machineData = {
        id: newMachine.id,
        location: newMachine.location,
        lat: parseFloat(newMachine.lat) || 0,
        lng: parseFloat(newMachine.lng) || 0,
        status: newMachine.status,
        assigned_technician: newMachine.assigned_technician || null,
        notes: newMachine.notes || null
      };

      if (showEditModal && selectedMachine) {
        // Update existing machine
        await machinesAPI.update(selectedMachine.id, machineData);
      } else {
        // Create new machine
        await machinesAPI.create(machineData);
      }

      await onDataUpdate();
      setShowAddModal(false);
      setShowEditModal(false);
      setSelectedMachine(null);
    } catch (error) {
      console.error('Error saving machine:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMachine) return;

    setIsLoading(true);
    try {
      await machinesAPI.delete(selectedMachine.id);
      await onDataUpdate();
      setShowDeleteModal(false);
      setSelectedMachine(null);
    } catch (error) {
      console.error('Error deleting machine:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncWithAPI = async () => {
    setIsLoading(true);
    try {
      // You can set a default API URL or get it from user input
      const apiUrl = prompt('Въведете URL на API за синхронизиране:');
      if (apiUrl) {
        const result = await machinesAPI.syncWithAPI(apiUrl);
        showSuccess(result.message);
        await onDataUpdate();
      }
    } catch (error) {
      console.error('Error syncing with API:', error);
      showError('Грешка при синхронизиране с API');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Database className="h-6 w-6 mr-2" />
              Машини ({machines.length})
            </h1>
            <p className="text-gray-600 mt-1">Управление на всички машини в системата</p>
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <button
              onClick={handleSyncWithAPI}
              disabled={isLoading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Синхронизирай с API
            </button>

            {userRole === 'admin' && (
              <button
                onClick={handleAddMachine}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Добави машина
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Локация
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Статус
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    Техник
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Последна актуализация
                </th>
                {userRole === 'admin' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Действия
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedMachines.map((machine) => (
                <tr key={machine.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {machine.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      {machine.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(machine.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {userRole !== 'technician' ? (
                      <div className="flex items-center space-x-2">
                        <select
                          value={machine.assignedTechnician || ''}
                          onChange={(e) => handleAssignTechnician(machine.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          disabled={isLoading}
                        >
                          <option value="">Избери техник...</option>
                          {technicians.map((technician) => (
                            <option key={technician.id} value={technician.full_name}>
                              {technician.full_name}
                            </option>
                          ))}
                        </select>
                        {machine.assignedTechnician && (
                          <button
                            onClick={() => handleAssignTechnician(machine.id, '')}
                            className="text-red-600 hover:text-red-800 text-xs"
                            title="Премахни техник"
                            disabled={isLoading}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ) : (
                      <span>{machine.assignedTechnician || '-'}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(machine.lastUpdated)}
                  </td>
                  {userRole === 'admin' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditMachine(machine)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Редактирай"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMachine(machine)}
                          className="text-red-600 hover:text-red-900"
                          title="Изтрий"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {machines.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          itemsPerPage={itemsPerPage}
          totalItems={machines.length}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )}

      {/* Add/Edit Machine Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {showEditModal ? 'Редактирай машина' : 'Добави нова машина'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID на машината
                  </label>
                  <input
                    type="text"
                    value={newMachine.id}
                    onChange={(e) => setNewMachine({...newMachine, id: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Локация
                  </label>
                  <input
                    type="text"
                    value={newMachine.location}
                    onChange={(e) => setNewMachine({...newMachine, location: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ширина
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={newMachine.lat}
                      onChange={(e) => setNewMachine({...newMachine, lat: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Дължина
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={newMachine.lng}
                      onChange={(e) => setNewMachine({...newMachine, lng: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Статус
                  </label>
                  <select
                    value={newMachine.status}
                    onChange={(e) => setNewMachine({...newMachine, status: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="repaired">Отремонтирана</option>
                    <option value="maintenance">За ремонт</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Назначен техник
                  </label>
                  <select
                    value={newMachine.assigned_technician}
                    onChange={(e) => setNewMachine({...newMachine, assigned_technician: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Избери техник...</option>
                    {technicians.map((technician) => (
                      <option key={technician.id} value={technician.full_name}>
                        {technician.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Бележки
                  </label>
                  <textarea
                    value={newMachine.notes}
                    onChange={(e) => setNewMachine({...newMachine, notes: e.target.value})}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                      setSelectedMachine(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 w-full sm:w-auto"
                  >
                    Отказ
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto"
                  >
                    {isLoading ? 'Запазва...' : (showEditModal ? 'Обнови' : 'Добави')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMachine && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Потвърди изтриване
              </h3>
              <p className="text-gray-700 mb-4">
                Сигурни ли сте, че искате да изтриете машината <strong>{selectedMachine.id}</strong>?
                Това действие не може да бъде отменено.
              </p>
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedMachine(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 w-full sm:w-auto"
                >
                  Отказ
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 w-full sm:w-auto"
                >
                  {isLoading ? 'Изтрива...' : 'Изтрий'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        showCancel={modal.showCancel}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
      />
    </div>
  );
};

export default MachinesList;