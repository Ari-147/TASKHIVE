import React, { useState, useMemo } from 'react';
import Avatar from '../common/Avatar';
import SearchInput from '../common/SearchInput';
import Skeleton from '../common/Skeleton';
import EmptyState from '../common/EmptyState';
import Badge from '../common/Badge';
import './UserList.css';

const UserList = ({ users, selectedUser, onSelectUser, loading, onlineUsers = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(user => 
      user.full_name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  const isUserOnline = (userId) => {
    return onlineUsers.includes(userId);
  };

  if (loading) {
    return (
      <div className="user-list">
        <div className="user-list-header">
          <h2 className="user-list-title">Users</h2>
        </div>
        <div className="user-list-items">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="user-item-skeleton">
              <Skeleton variant="circle" size="md" />
              <div className="user-info-skeleton">
                <Skeleton variant="text" width="120px" />
                <Skeleton variant="text" width="160px" size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="user-list">
      <div className="user-list-header">
        <h2 className="user-list-title">Users</h2>
        <Badge variant="primary" size="sm">{users.length}</Badge>
      </div>
      
      <div className="user-list-search">
        <SearchInput
          placeholder="Search users..."
          value={searchQuery}
          onChange={setSearchQuery}
          size="sm"
        />
      </div>

      <div className="user-list-items">
        {filteredUsers.length === 0 ? (
          <EmptyState
            variant="users"
            size="sm"
            title={searchQuery ? 'No users found' : 'No users yet'}
            description={searchQuery ? 'Try a different search term' : 'Users will appear here when they sign up'}
          />
        ) : (
          filteredUsers.map(user => {
            const isOnline = isUserOnline(user.id);
            return (
              <div
                key={user.id}
                className={`user-item ${selectedUser?.id === user.id ? 'active' : ''}`}
                onClick={() => onSelectUser(user)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectUser(user);
                  }
                }}
              >
                <Avatar
                  name={user.full_name}
                  size="md"
                  status={isOnline ? 'online' : 'offline'}
                />
                <div className="user-info">
                  <div className="user-name">{user.full_name}</div>
                  <div className="user-email">{user.email}</div>
                </div>
                {user.unread_count > 0 && (
                  <Badge variant="danger" size="sm">
                    {user.unread_count}
                  </Badge>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UserList;