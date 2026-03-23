import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, ArrowLeft, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function Messages() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialConvId = urlParams.get('conv');
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedConvId, setSelectedConvId] = useState(initialConvId);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser);
  }, []);

  const { data: conversations } = useQuery({
    queryKey: ['conversations', currentUser?.email],
    queryFn: () => base44.entities.Conversation.filter({ participants: currentUser.email }, '-last_message_at'),
    enabled: !!currentUser?.email,
    initialData: [],
    refetchInterval: 5000,
  });

  const { data: messages } = useQuery({
    queryKey: ['messages', selectedConvId],
    queryFn: () => base44.entities.Message.filter({ conversation_id: selectedConvId }, 'created_date', 200),
    enabled: !!selectedConvId,
    initialData: [],
    refetchInterval: 3000,
  });

  const { data: profiles } = useQuery({
    queryKey: ['allProfilesForMessages'],
    queryFn: () => base44.entities.FounderProfile.list('-created_date', 500),
    initialData: [],
  });

  const profileMap = {};
  profiles.forEach(p => { profileMap[p.user_email] = p; });

  const selectedConv = conversations.find(c => c.id === selectedConvId);
  const otherEmail = selectedConv?.participants?.find(e => e !== currentUser?.email);
  const otherProfile = otherEmail ? profileMap[otherEmail] : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConvId || !currentUser) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage('');
    await base44.entities.Message.create({
      conversation_id: selectedConvId,
      sender_email: currentUser.email,
      content,
    });
    await base44.entities.Conversation.update(selectedConvId, {
      last_message: content.slice(0, 100),
      last_message_at: new Date().toISOString(),
      last_sender: currentUser.email,
    });
    queryClient.invalidateQueries({ queryKey: ['messages', selectedConvId] });
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
    setSending(false);
  };

  const getInitials = (name) => (name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="h-[calc(100vh-56px)] lg:h-screen flex">
      {/* Conversation list */}
      <div className={cn(
        "w-full lg:w-80 border-r border-border flex flex-col bg-card",
        selectedConvId ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-4 border-b border-border">
          <h1 className="text-lg font-bold">Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs mt-1">Start a chat from the Discover page</p>
            </div>
          ) : (
            conversations.map(conv => {
              const other = conv.participants?.find(e => e !== currentUser?.email);
              const otherP = other ? profileMap[other] : null;
              const active = conv.id === selectedConvId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-4 text-left hover:bg-secondary transition-colors border-b border-border",
                    active && "bg-accent"
                  )}
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={otherP?.avatar_url} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {getInitials(otherP?.full_name || other)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{otherP?.full_name || other}</p>
                    <p className="text-xs text-muted-foreground truncate">{conv.last_message || 'Start chatting...'}</p>
                  </div>
                  {conv.last_message_at && (
                    <span className="text-xs text-muted-foreground shrink-0">
                      {format(new Date(conv.last_message_at), 'MMM d')}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={cn(
        "flex-1 flex flex-col",
        !selectedConvId ? "hidden lg:flex" : "flex"
      )}>
        {selectedConvId ? (
          <>
            <div className="p-4 border-b border-border flex items-center gap-3 bg-card">
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSelectedConvId(null)}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <Avatar className="w-8 h-8">
                <AvatarImage src={otherProfile?.avatar_url} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(otherProfile?.full_name || otherEmail)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{otherProfile?.full_name || otherEmail}</p>
                {otherProfile?.startup_name && <p className="text-xs text-muted-foreground">{otherProfile.startup_name}</p>}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <AnimatePresence>
                {messages.map(msg => {
                  const isMe = msg.sender_email === currentUser?.email;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn("flex", isMe ? "justify-end" : "justify-start")}
                    >
                      <div className={cn(
                        "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                        isMe ? "bg-primary text-primary-foreground" : "bg-secondary"
                      )}>
                        <p>{msg.content}</p>
                        <p className={cn("text-xs mt-1", isMe ? "text-primary-foreground/60" : "text-muted-foreground")}>
                          {format(new Date(msg.created_date), 'h:mm a')}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-border bg-card">
              <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" size="icon" disabled={!newMessage.trim() || sending}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-medium">Select a conversation</p>
              <p className="text-sm mt-1">Choose from the sidebar to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}