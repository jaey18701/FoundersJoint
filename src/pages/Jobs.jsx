import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Briefcase, Plus } from 'lucide-react';
import JobBoard from '@/components/jobs/JobBoard';
import MyPostings from '@/components/jobs/MyPostings';
import MyApplications from '@/components/jobs/MyApplications';
import PostJobDialog from '@/components/jobs/PostJobDialog';

export default function Jobs() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-green-600" />
            Jobs Board
          </h1>
          <p className="text-muted-foreground mt-1">Startup jobs for Nigerian talent — and a place to hire yours</p>
        </div>
        <Button
          onClick={() => setShowPost(true)}
          className="gap-2 bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Post a Job
        </Button>
      </div>

      <Tabs defaultValue="browse">
        <TabsList>
          <TabsTrigger value="browse">Browse Jobs</TabsTrigger>
          <TabsTrigger value="my_apps">My Applications</TabsTrigger>
          <TabsTrigger value="my_posts">My Postings</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-4">
          <JobBoard currentUser={currentUser} />
        </TabsContent>

        <TabsContent value="my_apps" className="mt-4">
          <MyApplications currentUser={currentUser} />
        </TabsContent>

        <TabsContent value="my_posts" className="mt-4">
          <MyPostings
            currentUser={currentUser}
            onPost={() => setShowPost(true)}
          />
        </TabsContent>
      </Tabs>

      <PostJobDialog
        open={showPost}
        onClose={() => setShowPost(false)}
        currentUser={currentUser}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ['allJobs'] })}
      />
    </div>
  );
}