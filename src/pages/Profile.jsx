import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Save, Camera, X, Plus } from 'lucide-react';
import { industryLabels } from '@/components/shared/IndustryBadge';
import { fundingLabels } from '@/components/shared/FundingStageBadge';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const lookingForOptions = ['Co-Founder', 'Mentor', 'Investor', 'Advisor', 'Developer', 'Designer', 'Customers', 'Partnerships'];

export default function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newTag, setNewTag] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: existingProfiles } = useQuery({
    queryKey: ['myProfile', currentUser?.email],
    queryFn: () => base44.entities.FounderProfile.filter({ user_email: currentUser.email }),
    enabled: !!currentUser?.email,
  });

  const existingProfile = existingProfiles?.[0];

  const [form, setForm] = useState({
    full_name: '', headline: '', bio: '', startup_name: '', startup_description: '',
    industry: 'saas', funding_stage: 'idea', location: '',
    linkedin_url: '', twitter_url: '', website_url: '', avatar_url: '',
    looking_for: [],
  });

  useEffect(() => {
    if (existingProfile) {
      setForm({
        full_name: existingProfile.full_name || '',
        headline: existingProfile.headline || '',
        bio: existingProfile.bio || '',
        startup_name: existingProfile.startup_name || '',
        startup_description: existingProfile.startup_description || '',
        industry: existingProfile.industry || 'saas',
        funding_stage: existingProfile.funding_stage || 'idea',
        location: existingProfile.location || '',
        linkedin_url: existingProfile.linkedin_url || '',
        twitter_url: existingProfile.twitter_url || '',
        website_url: existingProfile.website_url || '',
        avatar_url: existingProfile.avatar_url || '',
        looking_for: existingProfile.looking_for || [],
      });
    } else if (currentUser) {
      setForm(prev => ({ ...prev, full_name: currentUser.full_name || '' }));
    }
  }, [existingProfile, currentUser]);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set('avatar_url', file_url);
  };

  const toggleLookingFor = (item) => {
    setForm(prev => ({
      ...prev,
      looking_for: prev.looking_for.includes(item)
        ? prev.looking_for.filter(i => i !== item)
        : [...prev.looking_for, item],
    }));
  };

  const handleSave = async () => {
    if (!form.full_name || !form.startup_name || !form.location) return;
    setSaving(true);
    const data = { ...form, user_email: currentUser.email };
    if (existingProfile) {
      await base44.entities.FounderProfile.update(existingProfile.id, data);
    } else {
      await base44.entities.FounderProfile.create(data);
    }
    queryClient.invalidateQueries({ queryKey: ['myProfile'] });
    toast.success('Profile saved!');
    setSaving(false);
  };

  const initials = (form.full_name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground mt-1">Tell other founders about you and your startup</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 lg:p-8 space-y-8">
          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="relative group">
              <Avatar className="w-20 h-20 ring-4 ring-border">
                <AvatarImage src={form.avatar_url} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">{initials}</AvatarFallback>
              </Avatar>
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-5 h-5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>
            <div>
              <p className="font-semibold">{form.full_name || 'Your Name'}</p>
              <p className="text-sm text-muted-foreground">Click the avatar to upload a photo</p>
            </div>
          </div>

          {/* Personal */}
          <div className="space-y-4">
            <h2 className="font-semibold text-lg">Personal Info</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Full Name *</Label>
                <Input value={form.full_name} onChange={e => set('full_name', e.target.value)} />
              </div>
              <div>
                <Label>Location *</Label>
                <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="San Francisco, CA" />
              </div>
            </div>
            <div>
              <Label>Headline</Label>
              <Input value={form.headline} onChange={e => set('headline', e.target.value)} placeholder="Building the future of..." />
            </div>
            <div>
              <Label>Bio</Label>
              <Textarea value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Tell founders about yourself..." rows={4} />
            </div>
          </div>

          {/* Startup */}
          <div className="space-y-4">
            <h2 className="font-semibold text-lg">Startup Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Startup Name *</Label>
                <Input value={form.startup_name} onChange={e => set('startup_name', e.target.value)} />
              </div>
              <div>
                <Label>Industry</Label>
                <Select value={form.industry} onValueChange={v => set('industry', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(industryLabels).filter(([k]) => k !== 'general').map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Funding Stage</Label>
              <Select value={form.funding_stage} onValueChange={v => set('funding_stage', v)}>
                <SelectTrigger className="w-full sm:w-56"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(fundingLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Startup Description</Label>
              <Textarea value={form.startup_description} onChange={e => set('startup_description', e.target.value)} placeholder="What does your startup do?" rows={3} />
            </div>
          </div>

          {/* Looking For */}
          <div className="space-y-3">
            <h2 className="font-semibold text-lg">What are you looking for?</h2>
            <div className="flex flex-wrap gap-2">
              {lookingForOptions.map(opt => (
                <Badge
                  key={opt}
                  variant={form.looking_for.includes(opt) ? 'default' : 'outline'}
                  className="cursor-pointer transition-colors"
                  onClick={() => toggleLookingFor(opt)}
                >
                  {form.looking_for.includes(opt) && <X className="w-3 h-3 mr-1" />}
                  {opt}
                </Badge>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h2 className="font-semibold text-lg">Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label>LinkedIn</Label>
                <Input value={form.linkedin_url} onChange={e => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." />
              </div>
              <div>
                <Label>Twitter / X</Label>
                <Input value={form.twitter_url} onChange={e => set('twitter_url', e.target.value)} placeholder="https://x.com/..." />
              </div>
              <div>
                <Label>Website</Label>
                <Input value={form.website_url} onChange={e => set('website_url', e.target.value)} placeholder="https://..." />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving || !form.full_name || !form.startup_name || !form.location} className="gap-2">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}