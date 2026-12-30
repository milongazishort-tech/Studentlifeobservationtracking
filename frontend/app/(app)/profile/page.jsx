'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import PushNotificationManager from '@/components/notifications/PushNotificationManager';
import {
  User,
  School,
  BookOpen,
  Clock,
  Bell,
  ShieldAlert,
  Save,
  CheckCircle2,
  Camera,
  Trash2,
  Briefcase,
  Pencil,
} from 'lucide-react';
import api from '@/lib/axios';

const resizeImageToDataUrl = (file, maxSize = 400) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Failed to load selected image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    university: '',
    department: '',
    targetWakeUpTime: '07:00',
    targetSleepTime: '23:00',
    reminderEnabled: true,
    reminderTime: '21:00',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const editFormRef = useRef(null);
  const designationInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        designation: user.designation || '',
        university: user.university || '',
        department: user.department || '',
        targetWakeUpTime: user.targetWakeUpTime || '07:00',
        targetSleepTime: user.targetSleepTime || '23:00',
        reminderEnabled: user.reminderEnabled ?? true,
        reminderTime: user.reminderTime || '21:00',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const result = await updateProfile({
      name: formData.name.trim(),
      designation: formData.designation.trim(),
      university: formData.university.trim(),
      department: formData.department.trim(),
      targetWakeUpTime: formData.targetWakeUpTime,
      targetSleepTime: formData.targetSleepTime,
      reminderEnabled: formData.reminderEnabled,
      reminderTime: formData.reminderTime,
    });

    setIsLoading(false);
    if (result.success) {
      setSuccess('Profile updated successfully.');
    } else {
      setError(result.error);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    setError('');
    setSuccess('');
    setIsUploadingPhoto(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const result = await updateProfile({ profilePicture: dataUrl });
      if (result.success) {
        setSuccess('Profile picture updated successfully.');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message || 'Failed to process profile picture.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setError('');
    setSuccess('');
    setIsUploadingPhoto(true);
    const result = await updateProfile({ profilePicture: null });
    setIsUploadingPhoto(false);
    if (result.success) {
      setSuccess('Profile picture removed.');
    } else {
      setError(result.error);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your account and all associated cycles, checklists, and scores? This action CANNOT be undone.'
    );
    if (!confirmed) return;

    try {
      await api.delete('/users/me');
      logout();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete account.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          Student Profile & Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal information, target routine times, and reminders
        </p>
      </div>

      {error && <Alert type="error" title="Error" message={error} />}
      {success && <Alert type="success" title="Success" message={success} />}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex items-center gap-5">
        <div className="relative shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploadingPhoto}
            onClick={() => fileInputRef.current?.click()}
            title="Click to change profile picture"
            className="group relative block rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
          >
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user?.name || 'Profile picture'}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-100 shadow-sm group-hover:brightness-90 transition"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-indigo-100 text-indigo-700 font-black text-2xl flex items-center justify-center uppercase border-2 border-indigo-50 group-hover:bg-indigo-200 transition">
                {user?.name ? user.name.charAt(0) : 'S'}
              </div>
            )}
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md border-2 border-white group-hover:bg-indigo-700">
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>
          <button
            type="button"
            disabled={isUploadingPhoto}
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 w-full text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center justify-center gap-1 transition-colors"
          >
            <Camera className="w-3 h-3" />
            {user?.profilePicture ? 'Change Photo' : 'Add Photo'}
          </button>
          {user?.profilePicture && (
            <button
              type="button"
              disabled={isUploadingPhoto}
              onClick={handleRemovePhoto}
              className="mt-1 w-full text-[11px] font-semibold text-slate-400 hover:text-rose-600 flex items-center justify-center gap-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              Remove
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-extrabold text-slate-900 truncate">
                {user?.name || 'Student'}
              </h3>
              <p className="text-xs font-semibold text-indigo-600 flex items-center gap-1.5 mt-0.5 truncate">
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                {user?.designation ? user.designation : 'Add designation (e.g. Software Engineer)'}
              </p>
              <p className="text-xs text-slate-500 mt-1 truncate">
                {user?.university || 'University'} &middot; {user?.department || 'Department'}
              </p>
              {isUploadingPhoto && (
                <p className="text-[11px] font-semibold text-indigo-600 mt-1">Updating photo...</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setTimeout(() => designationInputRef.current?.focus(), 350);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition-colors shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
          </div>
        </div>
      </div>

      <form ref={editFormRef} onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-600" />
            Basic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
            />
            <Input
              ref={designationInputRef}
              label="Designation"
              name="designation"
              icon={Briefcase}
              placeholder="e.g. Software Engineer"
              value={formData.designation}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="University"
              name="university"
              icon={School}
              value={formData.university}
              onChange={handleChange}
            />
            <Input
              label="Department"
              name="department"
              icon={BookOpen}
              value={formData.department}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Target Routine (Frozen into Cycles)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Wake-up Time"
              type="time"
              name="targetWakeUpTime"
              value={formData.targetWakeUpTime}
              onChange={handleChange}
            />
            <Input
              label="Target Sleep Time"
              type="time"
              name="targetSleepTime"
              value={formData.targetSleepTime}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-600" />
            Daily Reminders
          </h3>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="reminderEnabled"
              name="reminderEnabled"
              checked={formData.reminderEnabled}
              onChange={handleChange}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
            <label htmlFor="reminderEnabled" className="text-sm font-medium text-slate-700">
              Enable Daily Push / App Reminders
            </label>
          </div>

          {formData.reminderEnabled && (
            <div className="max-w-xs">
              <Input
                label="Daily Reminder Time"
                type="time"
                name="reminderTime"
                value={formData.reminderTime}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="pt-2">
            <PushNotificationManager />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
            <Save className="w-4 h-4 mr-1.5" />
            Save Profile Changes
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="bg-red-50/60 rounded-2xl border border-red-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-red-900 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            Delete Account & Cascaded Data
          </h4>
          <p className="text-xs text-red-700 mt-1">
            Permanently erases all 30-day cycles, daily checklists, weekly summaries, and monthly reports.
          </p>
        </div>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={handleDeleteAccount}
        >
          Delete My Account
        </Button>
      </div>
    </div>
  );
}
