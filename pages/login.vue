<template>
  <div>
    <div class="left">
      <div>
        <div class="left-logo">get5</div>
        <div class="left-tagline">Plataforma de avaliação presencial</div>
      </div>
      <div>
        <div class="left-headline">
          Descubra como<br />sua empresa está<br /><span
            >na visão do cliente</span
          >
        </div>
        <div class="left-desc">
          Avaliadores registram experiências reais. Você acompanha tudo com
          indicadores e jornada configurável.
        </div>
      </div>
    </div>
    <div class="right">
      <div class="form-card">
        <div class="form-title">Bem-vindo de volta</div>
        <div class="form-sub">Faça login para continuar</div>
        <div class="field-group">
          <label class="field-label" for="email">Email</label>
          <input
            id="email"
            v-model="email"
            class="field-input"
            type="email"
            placeholder="seu@email.com"
          />
        </div>
        <div class="field-group">
          <label class="field-label" for="pass">Senha</label>
          <input
            id="pass"
            v-model="password"
            class="field-input"
            type="password"
            placeholder="••••••••"
          />
        </div>
        <div class="field-row">
          <label class="checkbox-label"
            ><input v-model="remember" class="checkbox-input" type="checkbox" />
            Manter conectado</label
          >
          <a class="forgot-link" href="#">Esqueci a senha</a>
        </div>
        <button
          class="btn-login"
          :class="{ loading: pending }"
          type="button"
          @click="onLogin"
        >
          <span class="btn-text">Entrar</span>
          <div class="spinner" />
        </button>
        <div class="divider">ou entre com conta demo</div>
        <div class="demo-pill" role="button" @click="fillDemo">
          <div class="demo-avatar" style="background: #fff1bf; color: #cea351">
            D
          </div>
          <div>
            <div class="demo-name">Diego — Padaria Real</div>
            <div class="demo-email">diego@padariareal.com.br</div>
          </div>
          <span class="demo-role">Gestor</span>
        </div>
        <p
          v-if="error"
          style="color: #b94040; font-size: 12px; margin-top: 10px"
        >
          {{ error }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ public: true, layout: false });
const email = ref("diego@padariareal.com.br");
const password = ref("12345678");
const remember = ref(true);
const pending = ref(false);
const error = ref("");
function fillDemo(): void {
  email.value = "diego@padariareal.com.br";
  password.value = "12345678";
}
async function onLogin(): Promise<void> {
  error.value = "";
  pending.value = true;
  try {
    await $fetch("/api/auth/login", {
      method: "POST",
      body: { email: email.value, password: password.value },
      credentials: "include",
    });
    await navigateTo("/");
  } catch (e: unknown) {
    error.value = "Não foi possível entrar. Verifique o email e a senha.";
  } finally {
    pending.value = false;
  }
}
</script>

<style src="~/assets/css/get5-login.css"></style>
<style>
body {
  margin: 0;
}
@media (max-width: 900px) {
  body,
  .left,
  .right {
    display: block;
    min-height: auto;
  }
  .right {
    padding: 32px 20px 48px;
  }
  .form-card {
    max-width: none;
  }
}
</style>
