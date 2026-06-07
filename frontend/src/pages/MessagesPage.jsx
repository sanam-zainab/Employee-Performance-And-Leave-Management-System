import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box, Typography, Button, Card, List, ListItem, ListItemText, ListItemButton,
  Divider, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert, CircularProgress, Badge, Tabs, Tab
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import MailIcon from '@mui/icons-material/Mail';

export default function MessagesPage() {
  const { user, API } = useAuth();
  const [tab, setTab]         = useState(0);
  const [inbox, setInbox]     = useState([]);
  const [sent, setSent]       = useState([]);
  const [contacts, setContacts] = useState([]);
  const [unread, setUnread]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [open, setOpen]       = useState(false);
  const [viewMsg, setViewMsg] = useState(null);
  const [form, setForm]       = useState({ receiverId: '', subject: '', body: '' });
  const [msg, setMsg]         = useState('');
  const [error, setError]     = useState('');
  const [saving, setSaving]   = useState(false);

  const fetchMessages = async () => {
    try {
      const [inboxRes, sentRes, contactsRes, unreadRes] = await Promise.all([
        API.get('/messages/inbox'),
        API.get('/messages/sent'),
        API.get('/messages/contacts'),
        API.get('/messages/unread-count'),
      ]);
      setInbox(inboxRes.data);
      setSent(sentRes.data);
      setContacts(contactsRes.data);
      setUnread(unreadRes.data.count);
    } catch (e) {
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleSend = async () => {
    setSaving(true);
    setError('');
    try {
      await API.post('/messages', form);
      setMsg('Message sent successfully');
      setOpen(false);
      setForm({ receiverId: '', subject: '', body: '' });
      fetchMessages();
    } catch (e) {
      setError(e.response?.data?.message || 'Send failed');
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (message) => {
    setViewMsg(message);
    if (!message.read && message.receiver?._id === user._id) {
      await API.put(`/messages/${message._id}/read`);
      fetchMessages();
    }
  };

  const messages = tab === 0 ? inbox : sent;

  if (loading) return <CircularProgress sx={{ m: 4 }} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h5" fontWeight="bold">Messages</Typography>
          {unread > 0 && <Badge badgeContent={unread} color="error"><MailIcon /></Badge>}
        </Box>
        <Button variant="contained" startIcon={<SendIcon />} onClick={() => { setError(''); setOpen(true); }}>
          Compose
        </Button>
      </Box>

      {msg && <Alert severity="success" onClose={() => setMsg('')} sx={{ mb: 2 }}>{msg}</Alert>}
      {error && !open && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label={`Inbox (${inbox.length})`} />
          <Tab label={`Sent (${sent.length})`} />
        </Tabs>
        <List>
          {messages.map((m, i) => (
            <React.Fragment key={m._id}>
              {i > 0 && <Divider />}
              <ListItem disablePadding>
                <ListItemButton onClick={() => handleView(m)}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography fontWeight={!m.read && tab === 0 ? 'bold' : 'normal'}>
                          {m.subject}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(m.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ flex: 1 }}>
                          {tab === 0 ? `From: ${m.sender?.name}` : `To: ${m.receiver?.name}`}
                        </Typography>
                        {!m.read && tab === 0 && <Chip label="Unread" size="small" color="primary" />}
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
            </React.Fragment>
          ))}
          {messages.length === 0 && (
            <ListItem>
              <ListItemText
                primary="No messages"
                secondary={tab === 0 ? 'Your inbox is empty.' : 'You have not sent any messages.'}
                sx={{ textAlign: 'center', py: 4 }}
              />
            </ListItem>
          )}
        </List>
      </Card>

      {/* Compose Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Compose Message</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
          <TextField
            select label="To" value={form.receiverId}
            onChange={(e) => setForm({ ...form, receiverId: e.target.value })}
            fullWidth sx={{ mt: 1, mb: 2 }} required
          >
            {contacts.map(c => (
              <MenuItem key={c._id} value={c._id}>
                {c.name} ({c.role}) — {c.department || 'N/A'}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Subject" value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            fullWidth sx={{ mb: 2 }} required
          />
          <TextField
            label="Message" value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            fullWidth multiline rows={5} required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<SendIcon />} onClick={handleSend} disabled={saving}>
            {saving ? <CircularProgress size={22} /> : 'Send'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Message Dialog */}
      <Dialog open={!!viewMsg} onClose={() => setViewMsg(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{viewMsg?.subject}</DialogTitle>
        <DialogContent>
          <Typography variant="caption" color="text.secondary" display="block" mb={2}>
            {String(viewMsg?.receiver?._id || viewMsg?.receiver) === String(user._id)
              ? `From: ${viewMsg?.sender?.name} · ${new Date(viewMsg?.createdAt).toLocaleString()}`
              : `To: ${viewMsg?.receiver?.name} · ${new Date(viewMsg?.createdAt).toLocaleString()}`}
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>{viewMsg?.body}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewMsg(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
