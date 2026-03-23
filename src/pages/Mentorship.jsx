import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { GraduationCap, Star, Plus } from 'lucide-react';
import MentorDirectory from '@/components/mentorship/MentorDirectory';
import MentorshipDashboard from '@/components/mentorship/MentorshipDashboard';
import BecomeMentorDialog from '@/components/mentorship/BecomeMentorDialog';

export default function Mentorship() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showBecomeMentor, setShowBecomeMentor] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: myMentorProfile, refetch: refetchMyMentor } = useQuery({
    queryKey: ['myMentorProfile', currentUser?.email],
    queryFn: () => base44.entities.MentorProfile.filter({ user_email: currentUser.email }),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  const isMentor = myMentorProfile?.length > 0;

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-green-600" />
            Mentorship
          </h1>
          <p className="text-muted-foreground mt-1">Connect with experienced founders for 1-on-1 guidance</p>
        </div>
        {!isMentor ? (
          <Button onClick={() => setShowBecomeMentor(true)} variant="outline" className="gap-2 border-green-600 text-green-600 hover:bg-green-50">
            <Star className="w-4 h-4" />
            Become a Mentor
          </Button>
        ) : (
          <Button onClick={() => setShowBecomeMentor(true)} variant="outline" className="gap-2">
            <Star className="w-4 h-4 fill-green-500 text-green-500" />
            Edit Mentor Profile
          </Button>
        )}
      </div>

      <Tabs defaultValue="find">
        <TabsList className="mb-2">
          <TabsTrigger value="find">Find a Mentor</TabsTrigger>
          <TabsTrigger value="dashboard">My Sessions</TabsTrigger>
          {isMentor && <TabsTrigger value="requests">Incoming Requests</TabsTrigger>}
        </TabsList>

        <TabsContent value="find">
          <MentorDirectory currentUser={currentUser} />
        </TabsContent>

        <TabsContent value="dashboard">
          <MentorshipDashboard currentUser={currentUser} asMentor={false} />
        </TabsContent>

        {isMentor && (
          <TabsContent value="requests">
            <MentorshipDashboard currentUser={currentUser} asMentor={true} />
          </TabsContent>
        )}
      </Tabs>

      <BecomeMentorDialog
        open={showBecomeMentor}
        onClose={() => setShowBecomeMentor(false)}
        currentUser={currentUser}
        existingProfile={myMentorProfile?.[0]}
        onSaved={refetchMyMentor}
      />
    </div>
  );
}