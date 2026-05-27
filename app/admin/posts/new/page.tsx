'use client';

import { useEffect, useState } from 'react';
import PostEditor from '@/components/admin/PostEditor';
import { blankPost } from '@/lib/store';
import { Post } from '@/lib/types';

export default function NewPostPage() {
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    setPost(blankPost());
  }, []);

  if (!post) return null;
  return <PostEditor post={post} />;
}
