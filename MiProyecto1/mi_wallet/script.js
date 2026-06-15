const TU_DINERO_DIGITAL = {
    requireSesion() {
        if (!TU_DINERO_DIGITAL.getUsuario()) {
            window.location.replace('login.html');
            return false;
        }
        return true;
    },

    logout() {
        TU_DINERO_DIGITAL.removeUsuario();
        TU_DINERO_DIGITAL.removeSaldo();
        TU_DINERO_DIGITAL.removeHistorial();
        window.location.href = 'login.html';
    }
};const TU_DINERO_DIGITAL_CONFIG = {
    MONTO_MAXIMO: 10000000,
    HISTORIAL_MAX: 100,
    LOCALE: 'es-CL',
    CREDENCIALES: {
        email: 'usuario@ddigital.com',
        password: '123123'
    }
};
const TU_DINERO_DIGITAL_STORAGE = {
    getUsuario: () => localStorage.getItem('digitalUsuario'),
    setUsuario: (email) => localStorage.setItem('digitalUsuario', email),
    removeUsuario: () => localStorage.removeItem('digitalUsuario'),

    getSaldo() {
        const raw = localStorage.getItem('digitalSaldo');
        return raw !== null ? parseInt(raw, 10) : 0;
    },
    setSaldo: (monto) => localStorage.setItem('digitalSaldo', String(monto)),
    removeSaldo: () => localStorage.removeItem('digitalSaldo'),

    getHistorial() {
        try { return JSON.parse(localStorage.getItem('digitalHistorial')) || []; }
        catch { return []; }
    },
    pushMovimiento(movimiento) {
        const historial = TU_DINERO_DIGITAL_STORAGE.getHistorial();
        historial.unshift(movimiento);
        if (historial.length > TU_DINERO_DIGITAL_CONFIG.HISTORIAL_MAX) historial.splice(TU_DINERO_DIGITAL_CONFIG.HISTORIAL_MAX);
        localStorage.setItem('digitalHistorial', JSON.stringify(historial));
    },
    removeHistorial: () => localStorage.removeItem('digitalHistorial'),

    getContactos() {
        try { return JSON.parse(localStorage.getItem('digitalContactos')) || []; }
        catch { return []; }
    },
    setContactos: (contactos) => localStorage.setItem('digitalContactos', JSON.stringify(contactos)),

    getPerfil: () => localStorage.getItem('digitalNombrePerfil'),
    setPerfil: (nombre) => localStorage.setItem('digitalNombrePerfil', nombre),

    getLimite: () => localStorage.getItem('digitalLimiteDiario'),
    setLimite: (monto) => localStorage.setItem('digitalLimiteDiario', String(monto))
};
const TU_DINERO_DIGITAL_UI = {
    formatCLP(monto) {
        return '$' + monto.toLocaleString(TU_DINERO_DIGITAL_CONFIG.LOCALE, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
    },

    escape(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(String(str)));
        return div.innerHTML;
    },

    mostrarError(selector, mensaje, duracion = 0) {
        const $alert = $(selector);
        $alert.removeClass('alert-success').addClass('alert-danger');
        $alert.html(`<i class="fas fa-exclamation-circle"></i> ${mensaje}`);
        $alert.slideDown();
        if (duracion > 0) setTimeout(() => $alert.slideUp(), duracion);
    },

    mostrarExito(selector, mensaje, duracion = 0) {
        const $alert = $(selector);
        $alert.removeClass('alert-danger').addClass('alert-success');
        $alert.html(`<i class="fas fa-check-circle"></i> ${mensaje}`);
        $alert.slideDown();
        if (duracion > 0) setTimeout(() => $alert.slideUp(), duracion);
    }
    const TU_DINERO_DIGITAL_VALIDATORS = {
    validarRUT(rut) {
        const limpio = rut.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
        if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;
        const cuerpo = limpio.slice(0, -1);
        const dvIngresado = limpio.slice(-1);
        let suma = 0, multiplo = 2;
        for (let i = cuerpo.length - 1; i >= 0; i--) {
            suma += parseInt(cuerpo[i]) * multiplo;
            multiplo = multiplo === 7 ? 2 : multiplo + 1;
        }
        const resultado = 11 - (suma % 11);
        const dvCalculado = resultado === 11 ? '0' : resultado === 10 ? 'K' : String(resultado);
        return dvIngresado === dvCalculado;
    },

    validarMonto(valor) {
        const montoFloat = parseFloat(valor);
        const monto = parseInt(valor, 10);
        if (!valor || isNaN(montoFloat) || montoFloat <= 0)
            return { ok: false, error: 'El monto debe ser mayor a $0' };
        if (montoFloat !== monto)
            return { ok: false, error: 'El monto no puede contener decimales' };
        if (monto > TU_DINERO_DIGITAL_CONFIG.MONTO_MAXIMO)
            return { ok: false, error: `El monto máximo es $${TU_DINERO_DIGITAL_CONFIG.MONTO_MAXIMO.toLocaleString(TU_DINERO_DIGITAL_CONFIG.LOCALE)}` };
        return { ok: true, monto };
    },

    validarNombre: (nombre) => /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nombre),

    validarNumeroCuenta: (numero) => /^\d+$/.test(numero)
},