"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createPost(content: string, clipId?: string, type: string = "TEXT", imageUrl?: string, videoUrl?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    await prisma.post.create({
      data: {
        userId: session.user.id,
        content,
        clipId: clipId || null,
        type,
        imageUrl: imageUrl || null,
        videoUrl: videoUrl || null,
      }
    });

    revalidatePath("/community");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create post:", error);
    return { success: false, error: "Database error occurred." };
  }
}

export async function toggleLike(postId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const userId = session.user.id;

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId
        }
      }
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id }
      });
    } else {
      await prisma.like.create({
        data: {
          postId,
          userId
        }
      });
    }

    revalidatePath("/community");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to toggle like:", error);
    return { success: false, error: "Database error occurred." };
  }
}

export async function createComment(postId: string, content: string, parentId?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    await prisma.comment.create({
      data: {
        postId,
        userId: session.user.id,
        content,
        parentId: parentId || null
      }
    });

    revalidatePath("/community");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to add comment:", error);
    return { success: false, error: "Database error occurred." };
  }
}
