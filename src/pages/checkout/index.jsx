import React, { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Radio,
  Divider,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import CreditCardIcon from "@mui/icons-material/CreditCard";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

// componentes do projeto
import EcommTopBar from "../../components/ecomm/EcommTopBar";
import Footer from "../../components/ecomm/EcommFooter";

const steps = ["Seus dados", "Pagamento", "Revisão"];

const ASAAS_LOGO =
  "https://cdn-boto.asaas.com/_next/static/media/header-logo.d237bbad.svg";

const MOCK_PLAN = {
  name: "Plano VIBE Premium",
  description: "Acesso completo às funcionalidades avançadas da plataforma.",
  price: 99.9,
  period: "/mês",
  features: [
    "Acesso ilimitado às VIBES",
    "Suporte prioritário",
    "Relatórios avançados",
  ],
};

const formatCurrency = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const CheckoutPage = () => {
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [loading, setLoading] = useState(false);

  const [customerData, setCustomerData] = useState({
    name: "",
    email: "",
    cpf: "",
    phone: "",
  });

  const [customerErrors, setCustomerErrors] = useState({
    name: "",
    email: "",
    cpf: "",
    phone: "",
  });

  const [cardData, setCardData] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });

  const [cardError, setCardError] = useState("");

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setCustomerData((prev) => ({ ...prev, [name]: value }));
    setCustomerErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "name" && !cardData.name) {
      setCardData((prev) => ({ ...prev, name: value }));
    }
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardData((prev) => ({ ...prev, [name]: value }));
    setCardError("");
  };

  const validateStep0 = () => {
    const newErrors = { name: "", email: "", cpf: "", phone: "" };

    if (!customerData.name) newErrors.name = "Informe seu nome completo";
    if (!customerData.email) newErrors.email = "Informe um e-mail válido";
    if (!customerData.cpf) newErrors.cpf = "Informe seu CPF";
    if (!customerData.phone) newErrors.phone = "Informe seu celular";

    setCustomerErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (!validateStep0()) return;
    }

    if (activeStep === steps.length - 1) return;
    setActiveStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    if (activeStep === 0) return;
    setActiveStep((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinish = () => {
    if (paymentMethod === "card") {
      if (
        !cardData.number ||
        !cardData.name ||
        !cardData.expiry ||
        !cardData.cvv
      ) {
        setCardError("Preencha todos os dados do cartão para finalizar.");
        return;
      }
    }

    setCardError("");
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      navigate("/console");
    }, 800);
  };

  const renderStepContent = () => {
    if (activeStep === 0) {
      return (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
            Seus dados
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Informe seus dados básicos para cobrança e notas fiscais.
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome completo"
                name="name"
                value={customerData.name}
                onChange={handleCustomerChange}
                error={!!customerErrors.name}
                helperText={customerErrors.name}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="E-mail"
                name="email"
                type="email"
                value={customerData.email}
                onChange={handleCustomerChange}
                error={!!customerErrors.email}
                helperText={customerErrors.email}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="CPF"
                name="cpf"
                value={customerData.cpf}
                onChange={handleCustomerChange}
                error={!!customerErrors.cpf}
                helperText={customerErrors.cpf}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Celular"
                name="phone"
                value={customerData.phone}
                onChange={handleCustomerChange}
                error={!!customerErrors.phone}
                helperText={customerErrors.phone}
              />
            </Grid>
          </Grid>
        </Box>
      );
    }

    if (activeStep === 1) {
      return (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
            Forma de pagamento
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Escolha a forma de pagamento preferida. Você poderá revisar antes de
            concluir.
          </Typography>

          <Grid container spacing={1.5} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Paper
                onClick={() => setPaymentMethod("card")}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor:
                    paymentMethod === "card" ? "#1976d2" : "rgba(0,0,0,0.12)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  backgroundColor:
                    paymentMethod === "card" ? "rgba(25,118,210,0.03)" : "#fff",
                  transition: "all 0.15s ease",
                }}
              >
                <Radio
                  checked={paymentMethod === "card"}
                  size="small"
                  sx={{ p: 0 }}
                />
                <CreditCardIcon fontSize="small" />
                <Typography variant="body2">Cartão de crédito</Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                onClick={() => setPaymentMethod("pix")}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor:
                    paymentMethod === "pix" ? "#16a34a" : "rgba(0,0,0,0.12)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  backgroundColor:
                    paymentMethod === "pix" ? "rgba(22,163,74,0.03)" : "#fff",
                  transition: "all 0.15s ease",
                }}
              >
                <Radio
                  checked={paymentMethod === "pix"}
                  size="small"
                  sx={{ p: 0 }}
                />
                <QrCode2Icon fontSize="small" />
                <Typography variant="body2">Pix</Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                onClick={() => setPaymentMethod("boleto")}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor:
                    paymentMethod === "boleto" ? "#0ea5e9" : "rgba(0,0,0,0.12)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  backgroundColor:
                    paymentMethod === "boleto"
                      ? "rgba(14,165,233,0.03)"
                      : "#fff",
                  transition: "all 0.15s ease",
                }}
              >
                <Radio
                  checked={paymentMethod === "boleto"}
                  size="small"
                  sx={{ p: 0 }}
                />
                <ReceiptLongIcon fontSize="small" />
                <Typography variant="body2">Boleto bancário</Typography>
              </Paper>
            </Grid>
          </Grid>

          {paymentMethod === "card" && (
            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, mb: 2 }}
                color="text.secondary"
              >
                Preencha os dados do cartão de crédito.
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Número do cartão"
                    name="number"
                    value={cardData.number}
                    onChange={handleCardChange}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Validade (MM/AA)"
                    name="expiry"
                    value={cardData.expiry}
                    onChange={handleCardChange}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="CVV"
                    name="cvv"
                    value={cardData.cvv}
                    onChange={handleCardChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nome impresso no cartão"
                    name="name"
                    value={cardData.name}
                    onChange={handleCardChange}
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {paymentMethod !== "card" && (
            <Typography variant="body2" color="text.secondary">
              Os dados para{" "}
              {paymentMethod === "pix" ? "Pix" : "boleto bancário"} serão
              exibidos após a confirmação do pedido.
            </Typography>
          )}
        </Box>
      );
    }

    if (activeStep === 2) {
      return (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
            Revise seus dados
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Confira se está tudo certo antes de finalizar o pagamento.
          </Typography>

          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, mb: 2, borderColor: "#e0e0e0" }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, mb: 1 }}
              color="text.secondary"
            >
              Dados pessoais
            </Typography>
            <Typography variant="body2">{customerData.name}</Typography>
            <Typography variant="body2">{customerData.email}</Typography>
            <Typography variant="body2">CPF: {customerData.cpf}</Typography>
            <Typography variant="body2">Celular: {customerData.phone}</Typography>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 2, borderColor: "#e0e0e0" }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, mb: 1 }}
              color="text.secondary"
            >
              Pagamento
            </Typography>
            <Typography variant="body2">
              Método:{" "}
              {paymentMethod === "card"
                ? "Cartão de crédito"
                : paymentMethod === "pix"
                ? "Pix"
                : "Boleto bancário"}
            </Typography>
          </Paper>

          {paymentMethod === "pix" && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1.5, display: "block" }}
            >
              Pagamentos via Pix costumam ser aprovados em poucos minutos.
            </Typography>
          )}

          {paymentMethod === "boleto" && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1.5, display: "block" }}
            >
              Boletos podem levar até 2 dias úteis para compensar após o
              pagamento.
            </Typography>
          )}
        </Box>
      );
    }

    return null;
  };

  const canGoNextFromStep0 =
    customerData.name &&
    customerData.email &&
    customerData.cpf &&
    customerData.phone;

  const canFinish =
    activeStep === 2 &&
    customerData.name &&
    customerData.email &&
    (paymentMethod !== "card" ||
      (cardData.number && cardData.name && cardData.expiry && cardData.cvv));

  const paymentMethodLabel =
    paymentMethod === "card"
      ? "Cartão de crédito"
      : paymentMethod === "pix"
      ? "Pix"
      : "Boleto bancário";

  return (
    <>
      <EcommTopBar
        cartCount={0}
        cartTotal="0,00"
        activeNavKey="checkout"
        onNavClick={() => {}}
        onCartClick={() => {}}
        onLogoClick={() => navigate("/")}
        onLoginClick={() => navigate("/login")}
      />

      <Box
        sx={{
          bgcolor: "#f5f5f7",
          minHeight: "100vh",
          py: { xs: 4, md: 6 },
        }}
      >
        <Container maxWidth="md">
          <Box
            sx={{
              mb: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <IconButton
                size="small"
                sx={{ display: { xs: "inline-flex", md: "none" } }}
                onClick={() => navigate(-1)}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Checkout
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Finalize sua assinatura com segurança.
                </Typography>
              </Box>
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              Etapa {activeStep + 1} de {steps.length}
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #e0e0e0",
              boxShadow:
                "0 18px 45px rgba(15,23,42,0.04), 0 0 0 1px rgba(148,163,184,0.08)",
              bgcolor: "#ffffff",
              overflow: "hidden",
            }}
          >
            <Box sx={{ p: { xs: 3, md: 4 } }}>
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Grid container spacing={4} alignItems="flex-start">
                <Grid item xs={12} md={7}>
                  {renderStepContent()}

                  {cardError && activeStep === 2 && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ mt: 1.5, display: "block" }}
                    >
                      {cardError}
                    </Typography>
                  )}

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mt: 4,
                    }}
                  >
                    <Button
                      startIcon={<ArrowBackIcon />}
                      disabled={activeStep === 0}
                      onClick={handleBack}
                      sx={{ textTransform: "none" }}
                    >
                      Voltar
                    </Button>

                    {activeStep < steps.length - 1 ? (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={activeStep === 0 && !canGoNextFromStep0}
                        sx={{
                          textTransform: "none",
                          borderRadius: 999,
                          px: 4,
                        }}
                      >
                        Continuar
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleFinish}
                        disabled={!canFinish || loading}
                        sx={{
                          textTransform: "none",
                          borderRadius: 999,
                          px: 4,
                        }}
                      >
                        {loading ? (
                          <CircularProgress size={22} color="inherit" />
                        ) : (
                          "Finalizar pagamento"
                        )}
                      </Button>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} md={5}>
                  <Paper
                    variant="outlined"
                    sx={{
                      borderRadius: 2,
                      borderColor: "#e0e0e0",
                      p: 2.5,
                      bgcolor: "#fafafa",
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 600, mb: 0.5 }}
                    >
                      Resumo do pedido
                    </Typography>

                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {MOCK_PLAN.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      {MOCK_PLAN.description}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Inclui:
                    </Typography>
                    {MOCK_PLAN.features.map((f, i) => (
                      <Typography key={i} variant="body2">
                        • {f}
                      </Typography>
                    ))}

                    <Divider sx={{ my: 2 }} />

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Forma de pagamento
                      </Typography>
                      <Typography variant="body2">{paymentMethodLabel}</Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Total
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {formatCurrency(MOCK_PLAN.price)}{" "}
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.secondary"
                        >
                          {MOCK_PLAN.period}
                        </Typography>
                      </Typography>
                    </Box>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 1, display: "block" }}
                    >
                      Cobrança recorrente. Você pode cancelar quando quiser.
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>

            {/* faixa inferior: Asaas + segurança */}
            <Box
              sx={{
                bgcolor: "#0130b9",
                px: { xs: 3, md: 4 },
                py: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <LockOutlinedIcon
                  sx={{ color: "rgba(255,255,255,0.9)", fontSize: 20 }}
                />
                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255,255,255,0.92)", fontWeight: 500 }}
                  >
                    Pagamento processado com segurança pela Asaas
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255,255,255,0.7)", display: "block" }}
                  >
                    Plataforma especializada em cobranças online e assinaturas.
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  width: 96,
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <img
                  src={ASAAS_LOGO}
                  alt="Asaas"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                />
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>

      <Footer />
    </>
  );
};

export default CheckoutPage;
