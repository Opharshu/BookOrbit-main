import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { authAPI, uploadAPI } from '../services/api'
import toast from 'react-hot-toast'
import {
  FiUser, FiMail, FiLock, FiGlobe, FiEdit3,
  FiTwitter, FiFacebook, FiInstagram, FiLinkedin,
  FiCamera, FiSave, FiEye, FiEyeOff
} from 'react-icons/fi'

const TABS = [
  { id: 'profile', label: 'Profile', icon: FiUser },
  { id: 'password', label: 'Password', icon: FiLock },
]

export default function ProfileSettings() {
  const { user, setUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [avatarUploading, setAvatarUploading] = useState(false)
  const avatarRef = useRef(null)

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    website: user?.website || '',
    socialLinks: {
      twitter: user?.socialLinks?.twitter || '',
      facebook: user?.socialLinks?.facebook || '',
      instagram: user?.socialLinks?.instagram || '',
      linkedin: user?.socialLinks?.linkedin || '',
    }
  })

  // For publisher: extra fields
  const [publisherForm, setPublisherForm] = useState({
    publisherName: user?.publisherInfo?.publisherName || '',
    description: user?.publisherInfo?.description || '',
  })

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPasses, setShowPasses] = useState({ current: false, new: false, confirm: false })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarUploading(true)
    try {
      const fd = new FormData(); fd.append('avatar', file)
      const { data } = await uploadAPI.avatar(fd)
      setUser(prev => ({ ...prev, avatar: data.avatar }))
      toast.success('Avatar updated!')
    } catch { toast.error('Avatar upload failed') }
    finally { setAvatarUploading(false) }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const payload = { ...profileForm }
      if (user?.role === 'publisher') {
        payload.publisherInfo = publisherForm
      }
      const { data } = await authAPI.updateProfile(payload)
      setUser(data.user)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally { setSavingProfile(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters')
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return toast.error('Passwords do not match')
    setSavingPassword(true)
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password changed successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSavingPassword(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-white mb-8">Account Settings</h1>

        {/* Avatar section */}
        <div className="card p-6 flex items-center gap-6 mb-8">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-primary-500 to-accent-cyan">
              {user?.avatar
                ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">{user?.name?.[0]}</div>
              }
            </div>
            <button
              onClick={() => avatarRef.current?.click()}
              disabled={avatarUploading}
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary-600 border-2 border-dark-bg flex items-center justify-center hover:bg-primary-500 transition-colors disabled:opacity-50"
            >
              <FiCamera size={13} className="text-white" />
            </button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <p className="text-white font-semibold">{user?.name}</p>
            <p className="text-slate-400 text-sm capitalize">{user?.role}</p>
            <p className="text-slate-500 text-xs mt-1">{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/10 mb-8">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 -mb-px ${
                tab === t.id ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}>
              <t.icon size={14} />{t.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Display Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                  <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                    className="input pl-11" required />
                </div>
              </div>
              <div>
                <label className="label">Website</label>
                <div className="relative">
                  <FiGlobe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                  <input value={profileForm.website} onChange={e => setProfileForm(f => ({ ...f, website: e.target.value }))}
                    className="input pl-11" placeholder="https://yoursite.com" type="url" />
                </div>
              </div>
            </div>
            <div>
              <label className="label">Bio</label>
              <textarea value={profileForm.bio} onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                className="input resize-none" rows={3} placeholder="Tell readers about yourself..." maxLength={500} />
              <p className="text-slate-600 text-xs mt-1">{profileForm.bio.length}/500</p>
            </div>

            {/* Publisher-specific fields */}
            {user?.role === 'publisher' && (
              <div className="card p-5 space-y-4">
                <h3 className="text-white font-semibold text-sm">Publisher Info</h3>
                <div>
                  <label className="label">Publisher Name</label>
                  <input value={publisherForm.publisherName}
                    onChange={e => setPublisherForm(f => ({ ...f, publisherName: e.target.value }))}
                    className="input" placeholder="Your publishing name or brand" />
                </div>
                <div>
                  <label className="label">Publisher Description</label>
                  <textarea value={publisherForm.description}
                    onChange={e => setPublisherForm(f => ({ ...f, description: e.target.value }))}
                    className="input resize-none" rows={3} placeholder="Describe your publishing focus..." maxLength={500} />
                </div>
              </div>
            )}

            {/* Social Links */}
            <div className="card p-5">
              <h3 className="text-white font-semibold text-sm mb-4">Social Links</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'twitter', icon: FiTwitter, placeholder: 'https://twitter.com/you', color: 'text-sky-400' },
                  { key: 'facebook', icon: FiFacebook, placeholder: 'https://facebook.com/you', color: 'text-blue-400' },
                  { key: 'instagram', icon: FiInstagram, placeholder: 'https://instagram.com/you', color: 'text-pink-400' },
                  { key: 'linkedin', icon: FiLinkedin, placeholder: 'https://linkedin.com/in/you', color: 'text-blue-300' },
                ].map(({ key, icon: Icon, placeholder, color }) => (
                  <div key={key} className="relative">
                    <Icon className={`absolute left-4 top-1/2 -translate-y-1/2 ${color}`} size={15} />
                    <input
                      value={profileForm.socialLinks[key]}
                      onChange={e => setProfileForm(f => ({ ...f, socialLinks: { ...f.socialLinks, [key]: e.target.value } }))}
                      className="input pl-11"
                      placeholder={placeholder}
                      type="url"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2 px-8 py-3 disabled:opacity-50">
              <FiSave size={16} />{savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}

        {/* Password Tab */}
        {tab === 'password' && (
          <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
            {[
              { key: 'currentPassword', label: 'Current Password', show: 'current' },
              { key: 'newPassword', label: 'New Password', show: 'new' },
              { key: 'confirmPassword', label: 'Confirm New Password', show: 'confirm' },
            ].map(({ key, label, show }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                  <input
                    type={showPasses[show] ? 'text' : 'password'}
                    value={passwordForm[key]}
                    onChange={e => setPasswordForm(f => ({ ...f, [key]: e.target.value }))}
                    className="input pl-11 pr-11"
                    required
                    minLength={key !== 'currentPassword' ? 6 : undefined}
                  />
                  <button type="button" onClick={() => setShowPasses(s => ({ ...s, [show]: !s[show] }))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                    {showPasses[show] ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
              </div>
            ))}
            <button type="submit" disabled={savingPassword} className="btn-primary flex items-center gap-2 px-8 py-3 disabled:opacity-50">
              <FiLock size={16} />{savingPassword ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
