'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PostEditor from '@/components/admin/PostEditor';
import { getById, blankPost } from '@/lib/store';
import { Post } from '@/lib/types';

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    const found = getById(id);
    if (!found) {
      router.replace('/admin');
      return;
    }
    setPost(found);
  }, [id, router]);

  if (!post) return null;
  return <PostEditor post={post} />;
}
