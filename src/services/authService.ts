import { User } from '@/types';
import { users as defaultUsers } from '@/data/users';
import { saveData, loadData, STORAGE_KEYS } from './persistenceService';

interface AuthSession {
  currentUser: User;
  isLoggedIn: boolean;
  loginTime: string;
}

const SESSION_KEY = 'lab_auth_session';

// 模块初始化：从持久化加载用户数据
const persistedUsers = loadData<User[]>(STORAGE_KEYS.USERS, []);
export const users: User[] = Array.isArray(persistedUsers) && persistedUsers.length > 0 ? persistedUsers : [...defaultUsers];
// 迁移：修正 ADMIN 用户部门并清除联系电话
const adminUser = users.find(u => u.name === 'ADMIN');
if (adminUser) {
  const needsMigrate = adminUser.department !== '智能感知实验室' || !adminUser.password || adminUser.phone === '13900000006';
  if (needsMigrate) {
    adminUser.department = '智能感知实验室';
    adminUser.password = 'Jie524543';
    adminUser.phone = '';
  }
}
// 确保 ADMIN 用户始终存在（持久化数据可能损坏或缺少管理员）
if (!users.find(u => u.name === 'ADMIN')) {
  const adminUser = defaultUsers.find(u => u.name === 'ADMIN');
  if (adminUser) users.unshift(adminUser);
}
if (Array.isArray(persistedUsers) && persistedUsers.length > 0) {
  saveData(STORAGE_KEYS.USERS, users);
}

// 保存用户到持久化
export function saveUsers(): void {
  saveData(STORAGE_KEYS.USERS, users);
}

/** 同步获取当前登录用户（从 localStorage 读取，适用于模块初始化） */
export function getSessionUserSync(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const session: AuthSession = JSON.parse(raw);
      if (session.isLoggedIn && session.currentUser) {
        return session.currentUser;
      }
    }
  } catch (e) {
    console.warn('[Auth] Failed to parse session sync:', e);
  }
  return null;
}

/** 同步获取当前用户 ID */
export function getCurrentUserId(): string | null {
  const user = getSessionUserSync();
  return user ? user.id : null;
}

/** 同步判断是否已登录 */
export function isLoggedInSync(): boolean {
  return getSessionUserSync() !== null;
}

export async function login(username: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
  const user = users.find(u => u.name === username || u.phone === username);
  if (!user) {
    return { success: false, message: '用户名或密码错误' };
  }
  // 使用用户存储的密码验证，兼容旧数据（无 password 字段时用默认密码）
  const validPassword = user.password ? password === user.password : password === 'lab123';
  if (!validPassword) {
    return { success: false, message: '用户名或密码错误' };
  }
  const session: AuthSession = {
    currentUser: user,
    isLoggedIn: true,
    loginTime: new Date().toISOString(),
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch(e) {
    console.warn('[Auth] Failed to save session:', e);
  }
  return { success: true, message: '登录成功', user };
}

export async function logout(): Promise<void> {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch(e) {
    console.warn('[Auth] Failed to remove session:', e);
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (sessionStr) {
      const session: AuthSession = JSON.parse(sessionStr);
      if (session.isLoggedIn && session.currentUser) {
        return session.currentUser;
      }
    }
  } catch(e) {
    console.warn('[Auth] Failed to get session:', e);
  }
  // 兜底：返回第一个用户（通常是 ADMIN）
  return Array.isArray(users) && users.length > 0 ? users[0] : null;
}
