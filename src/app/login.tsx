import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import { useAuth } from "@/contexts/auth-context";

export default function LoginScreen() {
  const router = useRouter();

  const {
    user,
    isLoading,
    login,
    register,
    logout,
    requestPasswordRecovery,
    confirmPasswordRecovery,
    profilePhotoUrl,
    updateProfilePhoto,
  } = useAuth();

  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPhotoSubmitting, setIsPhotoSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Controle das etapas de recuperação de senha.
  const [recoveryStep, setRecoveryStep] = useState<"email" | "code" | null>(null);
  const [recoveryTokenId, setRecoveryTokenId] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Login e cadastro.
  async function handleSubmit() {
    const emailLimpo = email.trim().toLowerCase();

    setErrorMessage("");

    if (!emailLimpo || !senha.trim()) {
      setErrorMessage("Preencha seu e-mail e sua senha.");
      return;
    }

    if (!emailLimpo.includes("@")) {
      setErrorMessage("Digite um endereço de e-mail válido.");
      return;
    }

    if (senha.length < 8) {
      setErrorMessage("Sua senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    if (modoCadastro) {
      if (!nome.trim()) {
        setErrorMessage("Informe seu nome.");
        return;
      }

      if (senha !== confirmarSenha) {
        setErrorMessage("As senhas não coincidem.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (modoCadastro) {
        await register(nome.trim(), emailLimpo, senha);
      } else {
        await login(emailLimpo, senha);
      }
    } catch (error) {
      console.error("Erro na autenticação:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível realizar a operação. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Encerrar sessão.
  async function handleLogout() {
    try {
      await logout();
      setNome("");
      setEmail("");
      setSenha("");
      setConfirmarSenha("");
    } catch (error) {
      console.error("Erro ao sair da conta:", error);
      Alert.alert("Erro", "Não foi possível encerrar sua sessão.");
    }
  }

  // Escolher uma foto da galeria e enviá-la ao Appwrite.
  async function handleChangeProfilePhoto() {
    try {
      setIsPhotoSubmitting(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permissão necessária",
          "Precisamos de acesso à galeria para escolher sua foto."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];

      if (typeof asset.fileSize !== "number" || asset.fileSize <= 0) {
        Alert.alert(
          "Não foi possível verificar o tamanho",
          "Tente selecionar outra imagem."
        );
        return;
      }

      const fileName =
        asset.fileName ?? `profile-${Date.now()}.jpg`;
      const extension = fileName.split(".").pop()?.toLowerCase();

      const fileType = (
        asset.mimeType ??
        (extension === "png"
          ? "image/png"
          : extension === "webp"
            ? "image/webp"
            : extension === "jpg" || extension === "jpeg"
              ? "image/jpeg"
              : "")
      ).toLowerCase();

      if (!["image/jpeg", "image/png", "image/webp"].includes(fileType)) {
        Alert.alert(
          "Formato não compatível",
          "Escolha uma imagem JPG, PNG ou WebP."
        );
        return;
      }

      if (asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert(
          "Imagem muito grande",
          "Escolha uma imagem de até 5 MB."
        );
        return;
      }

      await updateProfilePhoto({
        name: fileName,
        type: fileType,
        size: asset.fileSize,
        uri: asset.uri,
      });

      Alert.alert(
        "Foto atualizada!",
        "Sua foto de perfil foi alterada com sucesso."
      );
    } catch (error) {
      console.error("Erro ao atualizar foto:", error);

      Alert.alert(
        "Não foi possível alterar a foto",
        error instanceof Error ? error.message : "Tente novamente."
      );
    } finally {
      setIsPhotoSubmitting(false);
    }
  }

  // Abrir a recuperação de senha.
  function handleForgotPassword() {
    setRecoveryEmail(email.trim().toLowerCase());
    setRecoveryCode("");
    setNewPassword("");
    setConfirmNewPassword("");
    setRecoveryTokenId("");
    setErrorMessage("");
    setInfoMessage("");
    setRecoveryStep("email");
  }

  // Solicitar o código de recuperação.
  async function handleRequestRecovery() {
    const emailLimpo = recoveryEmail.trim().toLowerCase();

    if (!emailLimpo || !emailLimpo.includes("@")) {
      setErrorMessage("Digite um endereço de e-mail válido.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      const tokenId = await requestPasswordRecovery(emailLimpo);

      setRecoveryTokenId(tokenId);
      setRecoveryStep("code");
      setInfoMessage(
        "Se existir uma conta para esse e-mail, enviaremos um código de seis dígitos. Verifique sua caixa de entrada."
      );
    } catch (error) {
      console.error("Erro ao solicitar recuperação:", error);
      setErrorMessage(
        "Não foi possível iniciar a recuperação. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Confirmar o código e cadastrar a nova senha.
  async function handleConfirmRecovery() {
    if (!/^\d{6}$/.test(recoveryCode.trim())) {
      setErrorMessage("Digite o código de seis dígitos recebido.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage(
        "A nova senha precisa ter pelo menos 8 caracteres."
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage("As novas senhas não coincidem.");
      return;
    }

    if (!recoveryTokenId) {
      setErrorMessage("Solicite um novo código de recuperação.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await confirmPasswordRecovery(
        recoveryTokenId,
        recoveryCode.trim(),
        newPassword
      );

      setRecoveryStep(null);
      setEmail(recoveryEmail);
      setSenha("");
      setConfirmarSenha("");
      setRecoveryCode("");
      setNewPassword("");
      setConfirmNewPassword("");
      setRecoveryTokenId("");
      setInfoMessage("");

      Alert.alert(
        "Senha atualizada!",
        "Sua senha foi alterada. Agora você já pode entrar utilizando sua nova senha."
      );
    } catch (error) {
      console.error("Erro ao redefinir senha:", error);
      setErrorMessage(
        "Não foi possível redefinir a senha. Verifique o código e tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Voltar da recuperação para o login.
  function cancelRecovery() {
    setRecoveryStep(null);
    setRecoveryTokenId("");
    setRecoveryCode("");
    setNewPassword("");
    setConfirmNewPassword("");
    setErrorMessage("");
    setInfoMessage("");
  }

  // Entrar com Google (integração futura).
  function handleGoogleLogin() {
    Alert.alert(
      "Entrar com Google",
      "Estamos preparando a integração com o Google."
    );
  }

  // Alternar entre login e cadastro.
  function toggleMode() {
    setModoCadastro(!modoCadastro);
    setConfirmarSenha("");
    setNome("");
    setErrorMessage("");
    setInfoMessage("");
  }

  // Enquanto o Appwrite verifica a sessão.
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#BD6689" />
        <Text style={styles.loadingText}>
          Verificando sua conta...
        </Text>
      </View>
    );
  }

  // Interface apresentada quando existe uma conta conectada.
  if (user) {
    const initial = (user.name || user.email || "U")
      .trim()
      .charAt(0)
      .toUpperCase();

    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.profileContent}
      >
        <View style={styles.profileHeader}>
          <Text style={styles.profileTitle}>Minha conta</Text>

          {profilePhotoUrl ? (
            <Image
              source={{ uri: profilePhotoUrl }}
              style={styles.profilePhoto}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={handleChangeProfilePhoto}
            disabled={isPhotoSubmitting}
            activeOpacity={0.8}
          >
            {isPhotoSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.changePhotoButtonText}>
                Alterar foto de perfil
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.profileName}>
            Olá, {user.name || "Cliente"}!
          </Text>

          <Text style={styles.profileEmail}>{user.email}</Text>
        </View>

        <Text style={styles.sectionTitle}>Minha conta</Text>

        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>Dados pessoais</Text>
          <Text style={styles.cardDescription}>
            Nome: {user.name || "Não informado"}
          </Text>
          <Text style={styles.cardDescription}>
            E-mail: {user.email}
          </Text>
        </View>

        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>Endereço de entrega</Text>
          <Text style={styles.cardDescription}>
            Você poderá cadastrar seu endereço aqui.
          </Text>
        </View>

        <View style={styles.profileCard}>
          <Text style={styles.cardTitle}>
            Preferências de aparência
          </Text>
          <Text style={styles.cardDescription}>
            Em breve você poderá escolher entre os temas claro e escuro.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() =>
            Alert.alert(
              "Sair da conta",
              "Tem certeza de que deseja sair?",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Sair",
                  style: "destructive",
                  onPress: () => {
                    void handleLogout();
                  },
                },
              ]
            )
          }
          activeOpacity={0.8}
        >
          <Text style={styles.logoutButtonText}>Sair da conta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backHome}
          onPress={() => router.navigate("/")}
        >
          <Text style={styles.backHomeText}>Voltar para Home</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Interface de recuperação: informar e-mail.
  if (recoveryStep === "email") {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={cancelRecovery}
          >
            <Text style={styles.backButtonText}>← Voltar ao login</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.emoji}>🔐</Text>
            <Text style={styles.appName}>Recuperar senha</Text>
            <Text style={styles.subtitle}>BOLO DELIVERY</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Esqueceu sua senha?</Text>
            <Text style={styles.description}>
              Informe o e-mail utilizado na sua conta. Enviaremos um código de recuperação.
            </Text>

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="seuemail@exemplo.com"
              placeholderTextColor="#A99A93"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={recoveryEmail}
              onChangeText={setRecoveryEmail}
            />

            {errorMessage !== "" && (
              <Text style={styles.errorText}>{errorMessage}</Text>
            )}

            <TouchableOpacity
              style={[
                styles.mainButton,
                isSubmitting && styles.disabledButton,
              ]}
              onPress={handleRequestRecovery}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.mainButtonText}>Enviar código</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Interface de recuperação: informar código e nova senha.
  if (recoveryStep === "code") {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setRecoveryStep("email");
              setErrorMessage("");
              setInfoMessage("");
              setRecoveryCode("");
              setNewPassword("");
              setConfirmNewPassword("");
              setRecoveryTokenId("");
            }}
          >
            <Text style={styles.backButtonText}>← Alterar e-mail</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.emoji}>📩</Text>
            <Text style={styles.appName}>Verifique seu e-mail</Text>
            <Text style={styles.subtitle}>BOLO DELIVERY</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Criar nova senha</Text>
            <Text style={styles.description}>
              Digite o código de seis dígitos enviado para:
              {"\n"}
              {recoveryEmail}
            </Text>

            {infoMessage !== "" && (
              <Text style={styles.infoText}>{infoMessage}</Text>
            )}

            <Text style={styles.label}>Código de recuperação</Text>
            <TextInput
              style={styles.input}
              placeholder="000000"
              placeholderTextColor="#A99A93"
              keyboardType="number-pad"
              maxLength={6}
              value={recoveryCode}
              onChangeText={(value) =>
                setRecoveryCode(value.replace(/\D/g, ""))
              }
            />

            <Text style={styles.label}>Nova senha</Text>
            <TextInput
              style={styles.input}
              placeholder="Mínimo de 8 caracteres"
              placeholderTextColor="#A99A93"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <Text style={styles.label}>Confirmar nova senha</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite novamente sua senha"
              placeholderTextColor="#A99A93"
              secureTextEntry
              value={confirmNewPassword}
              onChangeText={setConfirmNewPassword}
            />

            {errorMessage !== "" && (
              <Text style={styles.errorText}>{errorMessage}</Text>
            )}

            <TouchableOpacity
              style={[
                styles.mainButton,
                isSubmitting && styles.disabledButton,
              ]}
              onPress={handleConfirmRecovery}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.mainButtonText}>
                  Redefinir senha
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resendButton}
              onPress={() => {
                setRecoveryStep("email");
                setRecoveryCode("");
                setRecoveryTokenId("");
                setErrorMessage("");
                setInfoMessage("");
              }}
              disabled={isSubmitting}
            >
              <Text style={styles.resendButtonText}>
                Solicitar outro código
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Interface de login e cadastro.
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.emoji}>🍰</Text>
          <Text style={styles.appName}>Bolo Delivery</Text>
          <Text style={styles.subtitle}>
            SEU PRÓXIMO BOLO FAVORITO ESTÁ AQUI
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>
            {modoCadastro ? "Crie sua conta" : "Bem-vindo de volta!"}
          </Text>

          <Text style={styles.description}>
            {modoCadastro
              ? "Cadastre-se para aproveitar nossos produtos."
              : "Entre para continuar aproveitando nossos bolos."}
          </Text>

          {modoCadastro && (
            <>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite seu nome"
                placeholderTextColor="#A99A93"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
              />
            </>
          )}

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seuemail@exemplo.com"
            placeholderTextColor="#A99A93"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo de 8 caracteres"
            placeholderTextColor="#A99A93"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />

          {modoCadastro && (
            <>
              <Text style={styles.label}>Confirmar senha</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite sua senha novamente"
                placeholderTextColor="#A99A93"
                secureTextEntry
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
              />
            </>
          )}

          {!modoCadastro && (
            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotPasswordText}>
                Esqueci minha senha
              </Text>
            </TouchableOpacity>
          )}

          {errorMessage !== "" && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          <TouchableOpacity
            style={[
              styles.mainButton,
              isSubmitting && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.mainButtonText}>
                {modoCadastro ? "Criar conta" : "Entrar"}
              </Text>
            )}
          </TouchableOpacity>

          {!modoCadastro && (
            <>
              <View style={styles.separator}>
                <View style={styles.separatorLine} />
                <Text style={styles.separatorText}>ou</Text>
                <View style={styles.separatorLine} />
              </View>

              <TouchableOpacity
                style={styles.googleButton}
                onPress={handleGoogleLogin}
                activeOpacity={0.8}
              >
                <Text style={styles.googleText}>G</Text>
                <Text style={styles.googleButtonText}>
                  Entrar com Google
                </Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              {modoCadastro
                ? "Já possui uma conta? "
                : "Ainda não possui uma conta? "}
            </Text>

            <TouchableOpacity onPress={toggleMode}>
              <Text style={styles.registerLink}>
                {modoCadastro ? "Entrar" : "Cadastre-se"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF7F8",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingBottom: 50,
  },

  header: {
    alignItems: "center",
    marginBottom: 28,
  },

  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },

  appName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#663D50",
  },

  subtitle: {
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 1.5,
    color: "#BD6689",
    marginTop: 8,
    textAlign: "center",
  },

  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    elevation: 3,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#663D50",
  },

  description: {
    fontSize: 14,
    color: "#806D65",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 21,
  },

  label: {
    color: "#663D50",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#F1D3E0",
    backgroundColor: "#FFF7F8",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: "#49352F",
    marginBottom: 18,
  },

  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 20,
  },

  forgotPasswordText: {
    color: "#BD6689",
    fontSize: 13,
    fontWeight: "bold",
  },

  errorText: {
    color: "#C44D63",
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 19,
  },

  infoText: {
    color: "#557A61",
    fontSize: 13,
    lineHeight: 20,
    backgroundColor: "#EDF6EF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
  },

  mainButton: {
    backgroundColor: "#BD6689",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.6,
  },

  mainButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 10,
    marginBottom: 18,
  },

  backButtonText: {
    color: "#BD6689",
    fontSize: 14,
    fontWeight: "bold",
  },

  resendButton: {
    alignItems: "center",
    marginTop: 20,
    padding: 8,
  },

  resendButtonText: {
    color: "#BD6689",
    fontWeight: "bold",
    fontSize: 13,
  },

  separator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
  },

  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#F1D3E0",
  },

  separatorText: {
    color: "#999999",
    marginHorizontal: 12,
  },

  googleButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9D9D0",
    borderRadius: 12,
    paddingVertical: 14,
  },

  googleText: {
    color: "#4285F4",
    fontSize: 19,
    fontWeight: "bold",
    marginRight: 12,
  },

  googleButtonText: {
    color: "#49352F",
    fontWeight: "600",
    fontSize: 14,
  },

  registerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 24,
  },

  registerText: {
    color: "#806D65",
    fontSize: 13,
  },

  registerLink: {
    color: "#BD6689",
    fontSize: 13,
    fontWeight: "bold",
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#FFF7F8",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#663D50",
    marginTop: 14,
  },

  profileContent: {
    padding: 22,
    paddingBottom: 90,
  },

  profileHeader: {
    alignItems: "center",
    marginTop: 45,
    marginBottom: 35,
  },

  profileTitle: {
    alignSelf: "flex-start",
    fontSize: 25,
    fontWeight: "bold",
    color: "#663D50",
    marginBottom: 25,
  },

  profilePhoto: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: "#F8DCE8",
    marginBottom: 12,
    backgroundColor: "#F8DCE8",
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#F8DCE8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  avatarText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#BD6689",
  },

  changePhotoButton: {
    backgroundColor: "#BD6689",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 150,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  changePhotoButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#663D50",
  },

  profileEmail: {
    fontSize: 14,
    color: "#888888",
    marginTop: 6,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#663D50",
    marginBottom: 14,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#F1D3E0",
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#663D50",
    marginBottom: 8,
  },

  cardDescription: {
    color: "#806D65",
    fontSize: 13,
    marginTop: 4,
  },

  logoutButton: {
    backgroundColor: "#FCE8EC",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
  },

  logoutButtonText: {
    color: "#C44D63",
    fontWeight: "bold",
    fontSize: 15,
  },

  backHome: {
    alignItems: "center",
    marginTop: 20,
    padding: 12,
  },

  backHomeText: {
    color: "#BD6689",
    fontWeight: "bold",
  },
});