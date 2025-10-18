
import React, { useState, useEffect, useCallback } from 'react';
import { DiscussionPost } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getDiscussionPosts, createDiscussionPost } from '../services/mockApi';
import { SendIcon } from './icons/Icons';

interface DiscussionForumProps {
  courseId: string;
}

const DiscussionForum: React.FC<DiscussionForumProps> = ({ courseId }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const coursePosts = await getDiscussionPosts(courseId);
      setPosts(coursePosts);
    } catch (error) {
      console.error("Failed to fetch discussion posts", error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePostSubmit = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    if (!user || !newPostContent.trim()) return;

    try {
      await createDiscussionPost(courseId, user.id, user.name, newPostContent, parentId);
      setNewPostContent('');
      fetchPosts(); // Refresh posts
    } catch (error) {
      console.error("Failed to create post", error);
    }
  };

  if (loading) {
    return <div>Loading discussion...</div>;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4">Discussion Forum</h2>
      
      <form onSubmit={handlePostSubmit} className="mb-6">
        <textarea
          value={newPostContent}
          onChange={(e) => setNewPostContent(e.target.value)}
          placeholder="Start a new discussion..."
          required
          rows={3}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600"
        />
        <button
          type="submit"
          className="mt-2 flex items-center bg-primary-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors duration-300"
        >
          <SendIcon />
          <span className="ml-2">Post</span>
        </button>
      </form>

      <div className="space-y-6">
        {posts.length > 0 ? (
          posts.map(post => <Post key={post.id} post={post} onReply={fetchPosts} courseId={courseId} />)
        ) : (
          <p className="text-gray-500">No discussions yet. Be the first to start one!</p>
        )}
      </div>
    </div>
  );
};

const Post: React.FC<{ post: DiscussionPost, onReply: () => void, courseId: string }> = ({ post, onReply, courseId }) => {
    const { user } = useAuth();
    const [isReplying, setIsReplying] = useState(false);
    const [replyContent, setReplyContent] = useState('');

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !replyContent.trim()) return;
        try {
            await createDiscussionPost(courseId, user.id, user.name, replyContent, post.id);
            setReplyContent('');
            setIsReplying(false);
            onReply();
        } catch (error) {
            console.error("Failed to post reply", error);
        }
    }

    return (
        <div className="flex space-x-4">
            <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                {post.authorName.charAt(0)}
            </div>
            <div className="flex-1">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                    <p className="font-semibold">{post.authorName}</p>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{post.content}</p>
                </div>
                <div className="text-xs text-gray-500 mt-1 flex space-x-4">
                    <span>{new Date(post.timestamp).toLocaleString()}</span>
                    <button onClick={() => setIsReplying(!isReplying)} className="font-semibold hover:underline">Reply</button>
                </div>

                {isReplying && (
                    <form onSubmit={handleReplySubmit} className="mt-2 ml-4">
                        <textarea
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder={`Reply to ${post.authorName}...`}
                            required
                            rows={2}
                            className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <div className="flex space-x-2 mt-1">
                             <button type="submit" className="text-xs bg-primary-500 text-white font-bold py-1 px-2 rounded hover:bg-primary-600">Post Reply</button>
                             <button type="button" onClick={() => setIsReplying(false)} className="text-xs bg-gray-200 dark:bg-gray-600 font-bold py-1 px-2 rounded hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        </div>
                    </form>
                )}

                {post.replies && post.replies.length > 0 && (
                    <div className="mt-4 space-y-4 pl-6 border-l-2 border-gray-200 dark:border-gray-600">
                        {post.replies.map(reply => (
                            <Post key={reply.id} post={reply} onReply={onReply} courseId={courseId} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DiscussionForum;
