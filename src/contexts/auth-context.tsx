import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { ID } from "react-native-appwrite";
import type { Models } from "react-native-appwrite";

import { account, avatars } from "@/lib/appwrite";

type AuthUser = Models.User<Models.Preferences>;

type ProfilePhotoFile = {
  name: string;
  type: string;
  size: number;
  uri: string;
};

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  profilePhotoUrl: string | null;

  login: (email: string, password: string) => Promise<void>;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => Promise<void>;

  requestPasswordRecovery: (email: string) => Promise<string>;

  confirmPasswordRecovery: (
    tokenId: string,
    code: string,
    newPassword: string
  ) => Promise<void>;

  updateProfilePhoto: (file: ProfilePhotoFile) => Promise<void>;
};

// Solicita um código de recuperação por e-mail.
async function requestPasswordRecovery(email: string) {
  const token = await account.createRecoveryOTP({ email });
  return token.$id;
}

// Confirma o código e atualiza a senha.
async function confirmPasswordRecovery(
  tokenId: string,
  code: string,
  newPassword: string
) {
  await account.updateRecoveryOTP({
    tokenId,
    secret: code,
    password: newPassword,
  });
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profilePhotoVersion, setProfilePhotoVersion] = useState(0);

  // Endereço atualizado da foto de perfil do usuário.
  const profilePhotoUrl = user
    ? `${avatars
        .getPhotoURL(180, 180, 90, undefined, undefined, user.$id)
        .toString()}&v=${profilePhotoVersion}`
    : null;

  // Verifica se já existe uma sessão ao abrir o aplicativo.
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const currentUser = await account.get();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Realiza o login.
  async function login(email: string, password: string) {
    await account.createEmailPasswordSession({
      email,
      password,
    });

    const currentUser = await account.get();
    setUser(currentUser);
  }

  // Cria uma conta e inicia a sessão.
  async function register(
    name: string,
    email: string,
    password: string
  ) {
    await account.create({
      userId: ID.unique(),
      email,
      password,
      name,
    });

    await login(email, password);
  }

  // Atualiza a foto de perfil do usuário autenticado.
  async function updateProfilePhoto(file: ProfilePhotoFile) {
    if (!user) {
      throw new Error(
        "Você precisa estar conectado para alterar sua foto."
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type.toLowerCase())) {
      throw new Error(
        "Formato de imagem não permitido. Use JPG, PNG ou WebP."
      );
    }

    if (
      !Number.isFinite(file.size) ||
      file.size <= 0 ||
      file.size > 5 * 1024 * 1024
    ) {
      throw new Error(
        "A imagem precisa ter mais de 0 byte e no máximo 5 MB."
      );
    }

    await avatars.updatePhoto({ file });

    // Atualiza os dados do usuário e força a renovação da URL da foto.
    const currentUser = await account.get();
    setUser(currentUser);
    setProfilePhotoVersion((current) => current + 1);
  }

  // Encerra a sessão.
  async function logout() {
    await account.deleteSession({
      sessionId: "current",
    });

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        profilePhotoUrl,
        login,
        register,
        logout,
        requestPasswordRecovery,
        confirmPasswordRecovery,
        updateProfilePhoto,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Permite acessar a autenticação em qualquer tela.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth precisa ser utilizado dentro de AuthProvider."
    );
  }

  return context;
}