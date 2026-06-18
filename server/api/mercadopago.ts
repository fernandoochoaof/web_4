import { MercadoPagoConfig, Preference } from "mercadopago";

if (!process.env.MP_ACCESS_TOKEN) {
  throw new Error(
    "[MercadoPago] MP_ACCESS_TOKEN no está definida. " +
      "Obtén tus credenciales en: https://www.mercadopago.com.mx/developers/panel"
  );
}

export const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
  options: { timeout: 5000 },
});

export const mpPreference = new Preference(mpClient);
