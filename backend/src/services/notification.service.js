import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getNotifications = async (userId) => {
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { product: true }
  });
};

export const markRead = async (notificationId, userId) => {
  const notif = await prisma.notification.findFirst({ where: { id: notificationId, userId } });
  if (!notif) throw new Error('Notification not found');
  return await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true }
  });
};

export const markAllRead = async (userId) => {
  return await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });
};

export const getUnreadCount = async (userId) => {
  return await prisma.notification.count({
    where: { userId, isRead: false }
  });
};

export const createNotification = async (userId, productId, type, message) => {
  return await prisma.notification.create({
    data: {
      userId,
      productId,
      type,
      message,
      isRead: false
    }
  });
};
