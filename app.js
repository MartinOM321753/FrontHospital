// Data
const initialRooms = [
    {
        id: 1,
        name: "Habitación 101",
        floor: "Piso 1",
        beds: [
            {
                id: "101-A",
                patientName: "María García",
                patientAge: 8,
                patientDiagnosis: "Apendicitis",
                status: "active",
                alert: false,
                nurseId: 1,
                admissionDate: "2024-01-15",
            },
            {
                id: "101-B",
                patientName: "",
                patientAge: null,
                patientDiagnosis: "",
                status: "available",
                alert: false,
                nurseId: null,
                admissionDate: null,
            },
        ],
    },
    {
        id: 2,
        name: "Habitación 102",
        floor: "Piso 1",
        beds: [
            {
                id: "102-A",
                patientName: "Carlos López",
                patientAge: 5,
                patientDiagnosis: "Fractura de brazo",
                status: "active",
                alert: true,
                nurseId: 1,
                admissionDate: "2024-01-14",
            },
            {
                id: "102-B",
                patientName: "Ana Martínez",
                patientAge: 10,
                patientDiagnosis: "Neumonía",
                status: "active",
                alert: false,
                nurseId: 2,
                admissionDate: "2024-01-13",
            },
        ],
    },
    {
        id: 3,
        name: "Habitación 103",
        floor: "Piso 2",
        beds: [
            {
                id: "103-A",
                patientName: "",
                patientAge: null,
                patientDiagnosis: "",
                status: "discharged",
                alert: false,
                nurseId: null,
                admissionDate: null,
            },
            {
                id: "103-B",
                patientName: "Pedro Sánchez",
                patientAge: 7,
                patientDiagnosis: "Gastroenteritis",
                status: "active",
                alert: false,
                nurseId: 2,
                admissionDate: "2024-01-12",
            },
        ],
    },
];

const initialNurses = [
    {
        id: 1,
        name: "Rosa Méndez",
        email: "rosa@hospital.com",
        phone: "777-123-4567",
        shift: "Matutino",
        specialty: "Pediatría General",
        active: true,
    },
    {
        id: 2,
        name: "Juan Pérez",
        email: "juan@hospital.com",
        phone: "777-234-5678",
        shift: "Vespertino",
        specialty: "Cuidados Intensivos",
        active: true,
    },
    {
        id: 3,
        name: "Lucia García",
        email: "lucia@hospital.com",
        phone: "777-345-6789",
        shift: "Nocturno",
        specialty: "Neonatología",
        active: true,
    },
];

const users = [
    { username: "admin", password: "admin123", role: "admin", name: "Dr. Rodríguez" },
    { username: "enfermera", password: "enf123", role: "nurse", name: "Rosa Méndez", nurseId: 1 },
];

// App State
class HospitalApp {
    constructor() {
        this.currentView = "dev-landing";
        this.previousView = null;
        this.selectedBedId = null;
        this.helpCooldown = 0;
        this.helpRequested = false;
        this.loggedInUser = null;
        this.shiftActive = true;
        this.rooms = JSON.parse(JSON.stringify(initialRooms));
        this.nurses = JSON.parse(JSON.stringify(initialNurses));
        this.isOffline = false;
        this.adminTab = "dashboard";
        this.searchTerm = "";
        this.filterStatus = "all";
        this.showModals = {};
        this.init();
    }

    init() {
        this.render();
        this.attachEventListeners();
    }

    navigateTo(view) {
        this.previousView = this.currentView;
        this.currentView = view;
        this.render();
    }

    goBack() {
        if (this.previousView) {
            this.currentView = this.previousView;
            this.previousView = null;
            this.render();
        }
    }

    getBedById(bedId) {
        for (const room of this.rooms) {
            const bed = room.beds.find((b) => b.id === bedId);
            if (bed) return bed;
        }
        return null;
    }

    handleHelpRequest() {
        if (this.helpCooldown === 0) {
            this.helpRequested = true;
            this.helpCooldown = 15;

            // Set alert on bed
            this.rooms = this.rooms.map((room) => ({
                ...room,
                beds: room.beds.map((bed) =>
                    bed.id === this.selectedBedId ? { ...bed, alert: true } : bed
                ),
            }));

            setTimeout(() => {
                this.helpRequested = false;
                this.render();
            }, 3000);

            this.startCooldown();
            this.render();
        }
    }

    startCooldown() {
        const interval = setInterval(() => {
            this.helpCooldown--;
            this.render();
            if (this.helpCooldown <= 0) clearInterval(interval);
        }, 1000);
    }

    simulatePatientQRScan(bedId = "102-A") {
        this.selectedBedId = bedId;
        this.navigateTo("patient-bed");
    }

    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById("loginUsername")?.value || "";
        const password = document.getElementById("loginPassword")?.value || "";

        if (!username.trim() || !password.trim()) {
            this.showError("Por favor complete todos los campos");
            return;
        }

        const user = users.find((u) => u.username === username && u.password === password);
        if (user) {
            this.loggedInUser = user;
            this.navigateTo(user.role === "admin" ? "admin-dashboard" : "nurse-dashboard");
        } else {
            this.showError("Credenciales incorrectas");
        }
    }

    showError(message) {
        const errorEl = document.getElementById("loginError");
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = "block";
        }
    }

    handleLogout() {
        this.loggedInUser = null;
        this.adminTab = "dashboard";
        this.navigateTo("dev-landing");
    }

    clearAlert(bedId) {
        this.rooms = this.rooms.map((room) => ({
            ...room,
            beds: room.beds.map((bed) =>
                bed.id === bedId ? { ...bed, alert: false } : bed
            ),
        }));
        this.render();
    }

    getStats() {
        let occupied = 0;
        let available = 0;
        let discharged = 0;
        let alerts = 0;

        this.rooms.forEach((room) => {
            room.beds.forEach((bed) => {
                if (bed.status === "active") occupied++;
                else if (bed.status === "available") available++;
                else if (bed.status === "discharged") discharged++;
                if (bed.alert) alerts++;
            });
        });

        return { occupied, available, discharged, alerts, total: occupied + available + discharged };
    }

    getNurseAssignedBeds() {
        if (!this.loggedInUser || this.loggedInUser.role !== "nurse") return [];
        const beds = [];
        this.rooms.forEach((room) => {
            room.beds.forEach((bed) => {
                if (bed.nurseId === this.loggedInUser.nurseId) {
                    beds.push({ ...bed, roomName: room.name });
                }
            });
        });
        return beds;
    }

    getFilteredBeds() {
        const allBeds = [];
        this.rooms.forEach((room) => {
            room.beds.forEach((bed) => {
                allBeds.push({ ...bed, roomName: room.name, roomId: room.id });
            });
        });

        return allBeds.filter((bed) => {
            const matchesSearch =
                this.searchTerm === "" ||
                bed.id.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                bed.patientName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                bed.roomName.toLowerCase().includes(this.searchTerm.toLowerCase());

            const matchesFilter = this.filterStatus === "all" || bed.status === this.filterStatus;

            return matchesSearch && matchesFilter;
        });
    }

    render() {
        const app = document.getElementById("app");
        app.innerHTML = this.getViewHTML();
        this.attachEventListeners();
    }

    getViewHTML() {
        if (this.currentView === "dev-landing") return this.renderDevLanding();
        if (this.currentView === "patient-bed") return this.renderPatientBed();
        if (this.currentView === "staff-login") return this.renderStaffLogin();
        if (this.currentView === "nurse-dashboard") return this.renderNurseDashboard();
        if (this.currentView === "admin-dashboard") return this.renderAdminDashboard();
        return "";
    }

    renderDevLanding() {
        return `
            <div class="landing-gradient d-flex align-items-center justify-content-center p-4">
                <div style="width: 100%; max-width: 448px;">
                    <div class="text-center mb-5">
                        <div class="circle-icon gradient-teal">
                            <i class="fas fa-baby"></i>
                        </div>
                        <h1 class="text-3xl font-bold text-teal mb-2">Hospital del Niño</h1>
                        <h2 class="text-xl font-medium text-teal">Morelense</h2>
                        <p class="text-gray mt-3 text-sm">Sistema de Gestión de Camas</p>
                    </div>

                    <div class="bg-white rounded-3xl shadow-xl p-4 mb-4">
                        <div class="bg-warning bg-opacity-10 border border-warning rounded-2xl p-3 mb-4">
                            <div class="d-flex align-items-center gap-2 text-warning">
                                <i class="fas fa-cog"></i>
                                <span class="font-medium">Modo Desarrollo</span>
                            </div>
                            <p class="text-warning text-sm mt-1 mb-0">Seleccione un flujo para probar</p>
                        </div>

                        <button class="btn button-large btn-info text-white rounded-2xl mb-3" id="btnQRScan">
                            <div class="button-icon">
                                <i class="fas fa-qrcode"></i>
                            </div>
                            <div class="text-start">
                                <p class="mb-0 font-bold">Simular Escaneo QR</p>
                                <p class="text-info-50 text-sm mb-0">Flujo del Paciente (Cama 102-A)</p>
                            </div>
                            <i class="fas fa-chevron-right ms-auto"></i>
                        </button>

                        <button class="btn button-large btn-warning text-white rounded-2xl mb-3" id="btnStaffLogin">
                            <div class="button-icon">
                                <i class="fas fa-sign-in-alt"></i>
                            </div>
                            <div class="text-start">
                                <p class="mb-0 font-bold">Acceso Personal</p>
                                <p class="text-warning-50 text-sm mb-0">Enfermería y Administración</p>
                            </div>
                            <i class="fas fa-chevron-right ms-auto"></i>
                        </button>

                        <div class="pt-3 border-top">
                            <div class="d-flex align-items-center justify-content-between">
                                <span class="text-gray d-flex align-items-center gap-2">
                                    <i class="fas fa-wifi" id="wifiIcon"></i>
                                    Simular modo sin conexión
                                </span>
                                <label class="toggle-switch">
                                    <input type="checkbox" id="offlineToggle">
                                    <span class="toggle-slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white bg-opacity-70 rounded-2xl p-3 text-sm">
                        <p class="font-medium text-gray mb-2">Credenciales de prueba:</p>
                        <div class="row g-2">
                            <div class="col-6">
                                <div class="bg-light rounded-xl p-2">
                                    <p class="font-medium text-teal mb-0">Admin</p>
                                    <p class="mb-0">admin / admin123</p>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="bg-light rounded-xl p-2">
                                    <p class="font-medium text-orange mb-0">Enfermera</p>
                                    <p class="mb-0">enfermera / enf123</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPatientBed() {
        const bed = this.getBedById(this.selectedBedId);

        if (bed?.status === "discharged" || bed?.status === "available") {
            return `
                <div class="d-flex flex-column min-vh-100" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);">
                    ${this.isOffline ? '<div class="offline-banner"><i class="fas fa-wifi-off"></i><span>Modo Sin Conexión</span></div>' : ''}

                    <div class="flex-grow-1 d-flex flex-column align-items-center justify-content-center p-4">
                        <div style="width: 100%; max-width: 448px; text-align: center;">
                            <div class="flex-center mb-5" style="width: 128px; height: 128px; background-color: #d1d5db; border-radius: 50%; margin: 0 auto;">
                                <i class="fas fa-check-circle text-gray-400" style="font-size: 64px;"></i>
                            </div>
                            <h1 class="h2 font-bold text-gray mb-4">Servicio Finalizado</h1>
                            <p class="text-gray mb-5">Esta cama ya no está activa. Gracias por confiar en nosotros.</p>
                            <div class="bg-white rounded-2xl p-4 shadow-lg">
                                <i class="fas fa-heart text-danger" style="font-size: 40px; margin-bottom: 12px; display: block;"></i>
                                <p class="text-gray">¡Que te mejores pronto!</p>
                            </div>
                        </div>
                    </div>

                    <div class="p-3 bg-white border-top">
                        <button class="btn btn-light w-100 py-3 font-medium" id="btnBackDev">
                            Volver al Modo Desarrollo
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="d-flex flex-column min-vh-100" style="background: linear-gradient(135deg, #f0fdfa 0%, white 50%, #fef3c7 100%);">
                ${this.isOffline ? '<div class="offline-banner"><i class="fas fa-wifi-off"></i><span>Modo Sin Conexión</span></div>' : ''}

                <div class="bg-white shadow-sm p-4">
                    <div class="d-flex align-items-center gap-3">
                        <div class="circle-icon gradient-teal" style="width: 56px; height: 56px; margin: 0;">
                            <i class="fas fa-baby" style="font-size: 28px;"></i>
                        </div>
                        <div>
                            <h1 class="h3 font-bold text-teal mb-0">¡Hola!</h1>
                            <p class="text-teal mb-0">Estás en la Cama <span class="font-bold">${this.selectedBedId}</span></p>
                        </div>
                    </div>
                    ${bed?.patientName ? `
                        <div class="mt-3 bg-info bg-opacity-10 rounded-xl p-2">
                            <p class="text-info mb-0">
                                <span class="font-medium">Paciente:</span> ${bed.patientName}
                            </p>
                        </div>
                    ` : ''}
                </div>

                <div class="flex-grow-1 d-flex flex-column align-items-center justify-content-center p-5">
                    <button id="helpButton" class="help-button-circle text-white" style="border: none; background: ${
                        this.helpCooldown > 0
                            ? 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%);'
                            : this.helpRequested
                            ? 'linear-gradient(135deg, #4ade80 0%, #16a34a 100%);'
                            : 'linear-gradient(135deg, #fb923c 0%, #f97316 100%);'
                    }" ${this.helpCooldown > 0 ? 'disabled' : ''}>
                        ${
                            this.helpCooldown > 0
                                ? `<p style="font-size: 48px; margin-bottom: 8px;">${this.helpCooldown}</p><p style="margin: 0; font-size: 14px;">Espere...</p>`
                                : this.helpRequested
                                ? `<i class="fas fa-check-circle" style="font-size: 64px; margin-bottom: 8px;"></i><p style="margin: 0; font-size: 20px;">¡Enviado!</p>`
                                : `<i class="fas fa-bell" style="font-size: 64px; margin-bottom: 12px;"></i><p style="margin: 0; font-size: 20px;">SOLICITAR AYUDA</p>`
                        }
                    </button>

                    ${
                        this.helpCooldown > 0
                            ? '<p class="mt-4 text-gray text-center">Por favor espere antes de solicitar ayuda nuevamente</p>'
                            : ''
                    }
                    ${
                        this.helpRequested && this.helpCooldown === 0
                            ? '<div class="mt-4 bg-success bg-opacity-10 text-success rounded-2xl px-4 py-3 d-flex align-items-center gap-2"><i class="fas fa-check-circle"></i><span class="font-medium">¡Solicitud enviada! Una enfermera vendrá pronto.</span></div>'
                            : ''
                    }
                </div>

                <div class="p-4 bg-white border-top">
                    <div class="flex-center gap-2 text-gray">
                        <i class="fas fa-phone"></i>
                        <span>En caso de emergencia, presione el botón rojo junto a su cama</span>
                    </div>
                </div>

                <div class="p-3 bg-light">
                    <button class="btn btn-secondary w-100 py-3 font-medium" id="btnBackDev2">
                        Volver al Modo Desarrollo
                    </button>
                </div>
            </div>
        `;
    }

    renderStaffLogin() {
        return `
            <div class="d-flex flex-column min-vh-100" style="background: linear-gradient(135deg, #f0fdfa 0%, white 50%, #fef3c7 100%);">
                ${this.isOffline ? '<div class="alert alert-warning mb-0 d-flex align-items-center gap-2"><i class="fas fa-wifi-off"></i><span>Modo Sin Conexión - Sesión guardada localmente</span></div>' : ''}

                <div class="p-3">
                    <button class="btn btn-link text-teal p-0 d-flex align-items-center gap-2" id="btnBackLogin">
                        <i class="fas fa-arrow-left"></i> Volver
                    </button>
                </div>

                <div class="flex-grow-1 d-flex flex-column align-items-center justify-content-center p-4">
                    <div style="width: 100%; max-width: 448px;">
                        <div class="text-center mb-5">
                            <div class="circle-icon gradient-teal">
                                <i class="fas fa-stethoscope"></i>
                            </div>
                            <h1 class="h3 font-bold text-teal">Acceso Personal</h1>
                            <p class="text-gray mt-1 mb-0">Hospital del Niño Morelense</p>
                        </div>

                        <form class="bg-white rounded-3xl shadow-xl p-4" id="loginForm">
                            <div id="loginError" class="alert alert-danger d-flex align-items-center gap-2 mb-3" style="display: none;">
                                <i class="fas fa-exclamation-circle"></i>
                                <span id="errorText"></span>
                            </div>

                            <div class="mb-3">
                                <label class="form-label text-gray font-medium">Usuario</label>
                                <div class="input-icon">
                                    <i class="fas fa-user"></i>
                                    <input type="text" id="loginUsername" class="form-input form-control" placeholder="Ingrese su usuario">
                                </div>
                            </div>

                            <div class="mb-3">
                                <label class="form-label text-gray font-medium">Contraseña</label>
                                <div class="input-icon">
                                    <i class="fas fa-lock"></i>
                                    <input type="password" id="loginPassword" class="form-input form-control" placeholder="Ingrese su contraseña">
                                </div>
                            </div>

                            <button type="submit" class="btn btn-info w-100 py-3 font-bold text-white rounded-2xl" style="background-color: #14b8a6;">
                                Iniciar Sesión
                            </button>

                            ${this.isOffline ? '<p class="text-center text-warning text-sm mt-3 d-flex align-items-center justify-content-center gap-2"><i class="fas fa-wifi-off"></i>Sesión guardada localmente</p>' : ''}
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    renderNurseDashboard() {
        const assignedBeds = this.getNurseAssignedBeds();
        const alertBeds = assignedBeds.filter((bed) => bed.alert);

        return `
            <div class="d-flex flex-column min-vh-100">
                ${this.isOffline ? '<div class="offline-banner text-sm"><i class="fas fa-wifi-off"></i><span>Modo Sin Conexión</span></div>' : ''}

                <div class="bg-white shadow-sm">
                    <div class="p-3 d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center gap-2">
                            <div class="circle-icon gradient-teal" style="width: 48px; height: 48px; margin: 0;">
                                <i class="fas fa-user" style="font-size: 24px;"></i>
                            </div>
                            <div>
                                <h1 class="h5 font-bold text-gray mb-0">${this.loggedInUser?.name}</h1>
                                <p class="text-sm text-gray mb-0">Enfermería</p>
                            </div>
                        </div>
                        <button class="btn btn-light p-2" id="btnLogout">
                            <i class="fas fa-sign-out-alt"></i>
                        </button>
                    </div>

                    <div class="px-3 pb-3">
                        <div class="bg-light rounded-2xl p-3 d-flex align-items-center justify-content-between">
                            <div class="d-flex align-items-center gap-2">
                                <i class="fas fa-bell" style="color: ${this.shiftActive ? '#14b8a6' : '#9ca3af'}; font-size: 24px;"></i>
                                <div>
                                    <p class="font-medium text-gray mb-0">Turno ${this.shiftActive ? "Activo" : "Inactivo"}</p>
                                    <p class="text-sm text-gray mb-0">Notificaciones ${this.shiftActive ? "activadas" : "desactivadas"}</p>
                                </div>
                            </div>
                            <label class="toggle-switch">
                                <input type="checkbox" id="shiftToggle" ${this.shiftActive ? 'checked' : ''}>
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                ${
                    alertBeds.length > 0 && this.shiftActive
                        ? `
                        <div class="mx-3 mt-3 p-3 text-white rounded-2xl" style="background: linear-gradient(135deg, #f97316 0%, #ef4444 100%);">
                            <div class="d-flex align-items-center gap-2">
                                <i class="fas fa-bell"></i>
                                <div>
                                    <p class="font-bold mb-0">${alertBeds.length} Solicitud(es) de Ayuda</p>
                                    <p class="text-sm mb-0">Camas: ${alertBeds.map((b) => b.id).join(", ")}</p>
                                </div>
                            </div>
                        </div>
                    `
                        : ""
                }

                <div class="flex-grow-1 p-3">
                    <h2 class="h5 font-bold text-gray mb-3">Mis Camas Asignadas (${assignedBeds.length})</h2>
                    <div class="row g-3">
                        ${assignedBeds
                            .map(
                                (bed) =>
                                    `
                            <div class="col-12 col-sm-6">
                                <div class="bed-card ${bed.alert ? "alert" : ""}" style="background: white;">
                                    <div class="p-3 ${bed.alert ? "bg-warning bg-opacity-10" : "bg-info bg-opacity-10"}">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <div class="d-flex align-items-center gap-2">
                                                <div class="flex-center" style="width: 48px; height: 48px; background-color: ${bed.alert ? '#f97316' : '#14b8a6'}; border-radius: 12px; color: white;">
                                                    <i class="fas fa-bed"></i>
                                                </div>
                                                <div>
                                                    <p class="font-bold text-gray mb-0">Cama ${bed.id}</p>
                                                    <p class="text-sm text-gray mb-0">${bed.roomName}</p>
                                                </div>
                                            </div>
                                            ${bed.alert ? '<div style="width: 12px; height: 12px; background-color: #f97316; border-radius: 50%; animation: pulse 2s infinite;"></div>' : ""}
                                        </div>
                                    </div>
                                    <div class="p-3">
                                        <p class="text-gray mb-1">
                                            <span class="font-medium">Paciente:</span> ${bed.patientName || "Sin asignar"}
                                        </p>
                                        ${bed.patientAge ? `<p class="text-gray mb-1 text-sm"><span class="font-medium">Edad:</span> ${bed.patientAge} años</p>` : ""}
                                        ${bed.patientDiagnosis ? `<p class="text-gray mb-3 text-sm"><span class="font-medium">Diagnóstico:</span> ${bed.patientDiagnosis}</p>` : ""}
                                        ${
                                            bed.alert
                                                ? `<button class="btn w-100 py-2 text-white font-medium" style="background-color: #f97316;" data-bed-id="${bed.id}" data-action="clearAlert">
                                                    <i class="fas fa-check-circle"></i> Marcar como Atendido
                                                </button>`
                                                : ""
                                        }
                                    </div>
                                </div>
                            </div>
                        `
                            )
                            .join("")}
                    </div>
                    ${
                        assignedBeds.length === 0
                            ? '<div class="text-center py-5"><i class="fas fa-bed text-gray" style="font-size: 64px; opacity: 0.3;"></i><p class="text-gray mt-3">No tienes camas asignadas</p></div>'
                            : ""
                    }
                </div>

                <div class="fixed-fab" id="btnScan">
                    <i class="fas fa-camera"></i>
                </div>
            </div>
        `;
    }

    renderAdminDashboard() {
        const stats = this.getStats();
        const filteredBeds = this.getFilteredBeds();

        return `
            <div class="d-flex flex-column min-vh-100">
                ${this.isOffline ? '<div class="offline-banner text-sm"><i class="fas fa-wifi-off"></i><span>Modo Sin Conexión</span></div>' : ''}

                <div class="bg-white shadow-sm p-3">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center gap-2">
                            <div class="circle-icon gradient-orange" style="width: 48px; height: 48px; margin: 0;">
                                <i class="fas fa-clipboard-list" style="font-size: 24px;"></i>
                            </div>
                            <div>
                                <h1 class="h5 font-bold text-gray mb-0">${this.loggedInUser?.name}</h1>
                                <p class="text-sm text-gray mb-0">Panel de Administración</p>
                            </div>
                        </div>
                        <button class="btn btn-light p-2" id="btnLogout">
                            <i class="fas fa-sign-out-alt"></i>
                        </button>
                    </div>
                </div>

                <div class="bg-white border-bottom px-2 py-2" style="overflow-x: auto;">
                    <div class="d-flex gap-1" style="min-width: max-content;">
                        <button class="tab-button active" data-tab="dashboard">
                            <i class="fas fa-home"></i> Inicio
                        </button>
                        <button class="tab-button" data-tab="rooms">
                            <i class="fas fa-building"></i> Habitaciones
                        </button>
                        <button class="tab-button" data-tab="beds">
                            <i class="fas fa-bed"></i> Camas
                        </button>
                        <button class="tab-button" data-tab="nurses">
                            <i class="fas fa-users"></i> Enfermeros
                        </button>
                    </div>
                </div>

                <div class="flex-grow-1 p-3 overflow-auto" style="padding-bottom: 100px;">
                    ${this.renderAdminTabContent(stats, filteredBeds)}
                </div>

                ${this.renderModals()}
            </div>
        `;
    }

    renderModals() {
        return `
            <!-- Modal de Detalles/QR Cama -->
            <div id="bedDetailsModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 500px;">
                    <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
                        <h3 class="h5 font-bold mb-0">Detalles de Cama</h3>
                        <button class="btn btn-link p-0" data-action="closeBedModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="p-4" id="bedDetailsContent"></div>
                </div>
            </div>

            <!-- Modal Agregar/Editar Habitación -->
            <div id="roomModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 500px;">
                    <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
                        <h3 class="h5 font-bold mb-0" id="roomModalTitle">Nueva Habitación</h3>
                        <button class="btn btn-link p-0" data-action="closeRoomModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="roomForm" class="p-4">
                        <div class="mb-3">
                            <label class="form-label font-medium">Nombre de Habitación</label>
                            <input type="text" id="roomName" class="form-control" placeholder="Ej: Habitación 101" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Piso</label>
                            <input type="text" id="roomFloor" class="form-control" placeholder="Ej: Piso 1" required>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-secondary flex-grow-1" data-action="closeRoomModal">Cancelar</button>
                            <button type="submit" class="btn text-white flex-grow-1" style="background-color: #14b8a6;">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Modal Agregar Cama a Habitación -->
            <div id="addBedModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 500px;">
                    <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
                        <h3 class="h5 font-bold mb-0">Agregar Cama</h3>
                        <button class="btn btn-link p-0" data-action="closeAddBedModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="addBedForm" class="p-4">
                        <div class="mb-3">
                            <label class="form-label font-medium">ID de Cama</label>
                            <input type="text" id="bedId" class="form-control" placeholder="Ej: 101-C" required>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-secondary flex-grow-1" data-action="closeAddBedModal">Cancelar</button>
                            <button type="submit" class="btn text-white flex-grow-1" style="background-color: #14b8a6;">Agregar</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Modal Agregar/Editar Enfermero -->
            <div id="nurseModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 500px;">
                    <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
                        <h3 class="h5 font-bold mb-0" id="nurseModalTitle">Nuevo Enfermero</h3>
                        <button class="btn btn-link p-0" data-action="closeNurseModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="nurseForm" class="p-4">
                        <div class="mb-3">
                            <label class="form-label font-medium">Nombre</label>
                            <input type="text" id="nurseName" class="form-control" placeholder="Nombre del enfermero" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Email</label>
                            <input type="email" id="nurseEmail" class="form-control" placeholder="email@hospital.com" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Teléfono</label>
                            <input type="tel" id="nursePhone" class="form-control" placeholder="777-000-0000" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Turno</label>
                            <select id="nurseShift" class="form-control" required>
                                <option>Matutino</option>
                                <option>Vespertino</option>
                                <option>Nocturno</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Especialidad</label>
                            <input type="text" id="nurseSpecialty" class="form-control" placeholder="Pediatría General" required>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-secondary flex-grow-1" data-action="closeNurseModal">Cancelar</button>
                            <button type="submit" class="btn text-white flex-grow-1" style="background-color: #a855f7;">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Modal Agregar Paciente -->
            <div id="patientModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 500px;">
                    <div class="d-flex align-items-center justify-content-between p-3 border-bottom">
                        <h3 class="h5 font-bold mb-0">Agregar Paciente</h3>
                        <button class="btn btn-link p-0" data-action="closePatientModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="patientForm" class="p-4">
                        <div class="mb-3">
                            <label class="form-label font-medium">Nombre del Paciente</label>
                            <input type="text" id="patientName" class="form-control" placeholder="Nombre completo" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Edad</label>
                            <input type="number" id="patientAge" class="form-control" placeholder="Edad en años" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Diagnóstico</label>
                            <input type="text" id="patientDiagnosis" class="form-control" placeholder="Diagnóstico principal" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Fecha de Ingreso</label>
                            <input type="date" id="patientAdmissionDate" class="form-control" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label font-medium">Enfermero Asignado</label>
                            <select id="patientNurse" class="form-control" required>
                                <option value="">Sin asignar</option>
                                ${this.nurses.filter(n => n.active).map(nurse => `<option value="${nurse.id}">${nurse.name} - ${nurse.shift}</option>`).join('')}
                            </select>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-secondary flex-grow-1" data-action="closePatientModal">Cancelar</button>
                            <button type="submit" class="btn text-white flex-grow-1" style="background-color: #14b8a6;">Agregar</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Modal Confirmar Eliminación -->
            <div id="confirmModal" class="modal-overlay" style="display: none;">
                <div class="modal-content" style="width: 100%; max-width: 400px;">
                    <div class="p-4 text-center">
                        <div style="width: 80px; height: 80px; background-color: #fee2e2; border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-exclamation-triangle text-danger" style="font-size: 40px;"></i>
                        </div>
                        <h3 class="h5 font-bold text-gray mb-2" id="confirmTitle">¿Está seguro?</h3>
                        <p class="text-gray mb-4" id="confirmMessage">Esta acción no se puede deshacer.</p>
                        <div class="d-flex gap-2">
                            <button class="btn btn-secondary flex-grow-1" data-action="closeConfirmModal">Cancelar</button>
                            <button class="btn btn-danger flex-grow-1" id="confirmBtn">Eliminar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderAdminTabContent(stats, filteredBeds) {
        if (this.adminTab === "dashboard") {
            return this.renderAdminDashboard_Dashboard(stats);
        } else if (this.adminTab === "rooms") {
            return this.renderAdminDashboard_Rooms();
        } else if (this.adminTab === "beds") {
            return this.renderAdminDashboard_Beds(filteredBeds);
        } else if (this.adminTab === "nurses") {
            return this.renderAdminDashboard_Nurses();
        }
        return "";
    }

    renderAdminDashboard_Dashboard(stats) {
        const alertBeds = [];
        this.rooms.forEach((room) => {
            room.beds.forEach((bed) => {
                if (bed.alert) alertBeds.push({ ...bed, roomName: room.name });
            });
        });

        return `
            <div class="space-y-6">
                <div class="row g-2">
                    <div class="col-6 col-sm-3">
                        <div class="stat-card">
                            <div class="stat-icon" style="background-color: #d1fae5; color: #14b8a6;">
                                <i class="fas fa-bed"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color: #14b8a6;">${stats.occupied}</div>
                                <div class="stat-label">Ocupadas</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-sm-3">
                        <div class="stat-card">
                            <div class="stat-icon" style="background-color: #dcfce7; color: #22c55e;">
                                <i class="fas fa-check-circle"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color: #22c55e;">${stats.available}</div>
                                <div class="stat-label">Disponibles</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-sm-3">
                        <div class="stat-card">
                            <div class="stat-icon" style="background-color: #fed7aa; color: #f97316;">
                                <i class="fas fa-bell"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color: #f97316;">${stats.alerts}</div>
                                <div class="stat-label">Alertas</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-sm-3">
                        <div class="stat-card">
                            <div class="stat-icon" style="background-color: #ede9fe; color: #a855f7;">
                                <i class="fas fa-th"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color: #a855f7;">${stats.total}</div>
                                <div class="stat-label">Total Camas</div>
                            </div>
                        </div>
                    </div>
                </div>

                ${
                    stats.alerts > 0
                        ? `
                    <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div style="background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); padding: 16px;">
                            <h3 class="font-bold text-white d-flex align-items-center gap-2 mb-0">
                                <i class="fas fa-bell"></i> Alertas Activas (${stats.alerts})
                            </h3>
                        </div>
                        <div class="p-3">
                            ${alertBeds
                                .map(
                                    (bed) =>
                                        `
                                <div class="d-flex align-items-center justify-content-between bg-warning bg-opacity-10 rounded-2xl p-2 mb-2">
                                    <div class="d-flex align-items-center gap-2">
                                        <div class="flex-center" style="width: 40px; height: 40px; background-color: #f97316; border-radius: 12px; color: white; animation: pulse 2s infinite;">
                                            <i class="fas fa-bell"></i>
                                        </div>
                                        <div>
                                            <p class="font-medium text-gray mb-0">Cama ${bed.id}</p>
                                            <p class="text-sm text-gray mb-0">${bed.patientName}</p>
                                        </div>
                                    </div>
                                    <button class="btn btn-sm text-white" style="background-color: #f97316;" data-bed-id="${bed.id}" data-action="clearAlert">
                                        Atender
                                    </button>
                                </div>
                            `
                                )
                                .join("")}
                        </div>
                    </div>
                `
                        : ""
                }

                <div class="bg-white rounded-2xl p-3 shadow-sm">
                    <h3 class="font-bold text-gray mb-3">Resumen de Habitaciones</h3>
                    ${this.rooms
                        .map(
                            (room) => {
                                const occupied = room.beds.filter((b) => b.status === "active").length;
                                const total = room.beds.length;
                                return `
                        <div class="d-flex align-items-center justify-content-between bg-light rounded-2xl p-2 mb-2">
                            <div class="d-flex align-items-center gap-2">
                                <div class="flex-center" style="width: 40px; height: 40px; background-color: #d1fae5; border-radius: 12px; color: #14b8a6;">
                                    <i class="fas fa-building"></i>
                                </div>
                                <div>
                                    <p class="font-medium text-gray mb-0">${room.name}</p>
                                    <p class="text-sm text-gray mb-0">${room.floor}</p>
                                </div>
                            </div>
                            <div class="text-end">
                                <p class="font-bold text-teal mb-0">${occupied}/${total}</p>
                                <p class="text-xs text-gray mb-0">ocupadas</p>
                            </div>
                        </div>
                    `;
                            }
                        )
                        .join("")}
                </div>
            </div>
        `;
    }

    renderAdminDashboard_Rooms() {
        return `
            <div>
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <h2 class="h5 font-bold text-gray mb-0">Gestión de Habitaciones</h2>
                    <button class="btn btn-sm text-white" style="background-color: #14b8a6;" data-action="openRoomModal">
                        <i class="fas fa-plus"></i> Nueva
                    </button>
                </div>
                ${this.rooms
                    .map(
                        (room) =>
                            `
                    <div class="room-card mb-3">
                        <div class="room-header d-flex align-items-center justify-content-between">
                            <div class="d-flex align-items-center gap-2">
                                <i class="fas fa-building"></i>
                                <div>
                                    <h3 class="h6 text-white mb-0">${room.name}</h3>
                                    <p class="text-opacity-75 text-white text-sm mb-0">
                                        ${room.floor} - ${room.beds.length} camas
                                    </p>
                                </div>
                            </div>
                            <div class="d-flex gap-1">
                                <button class="btn btn-sm bg-white bg-opacity-20 text-white" data-action="editRoom" data-room-id="${room.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm bg-white bg-opacity-20 text-white" data-action="deleteRoom" data-room-id="${room.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="p-3">
                            <div class="d-flex align-items-center justify-content-between mb-2">
                                <span class="text-sm font-medium text-gray">Camas en esta habitación</span>
                                <button class="btn btn-link btn-sm text-teal p-0" style="text-decoration: none;" data-action="openAddBedModal" data-room-id="${room.id}">
                                    <i class="fas fa-plus"></i> Agregar Cama
                                </button>
                            </div>
                            ${
                                room.beds.length === 0
                                    ? '<p class="text-gray-400 text-center py-3">No hay camas en esta habitación</p>'
                                    : `
                                <div class="row g-2">
                                    ${room.beds
                                        .map(
                                            (bed) =>
                                                `
                                        <div class="col-12 col-sm-6">
                                            <div class="border-2 rounded-2xl p-2" style="border-color: ${bed.alert ? "#fb923c" : bed.status === "active" ? "#2dd4bf" : "#dcfce7"}; background-color: ${bed.alert ? "#fffbeb" : bed.status === "active" ? "#f0fdfa" : "#f0fdf4"};">
                                                <div class="d-flex align-items-center justify-content-between mb-2">
                                                    <span class="font-bold text-gray">Cama ${bed.id}</span>
                                                    <span class="badge" style="background-color: ${bed.status === "active" ? "#d1fae5" : bed.status === "discharged" ? "#e5e7eb" : "#dcfce7"}; color: ${bed.status === "active" ? "#14b8a6" : bed.status === "discharged" ? "#6b7280" : "#22c55e"};">
                                                        ${bed.status === "active" ? "Ocupada" : bed.status === "discharged" ? "Alta" : "Libre"}
                                                    </span>
                                                </div>
                                                ${bed.patientName ? `<p class="text-sm text-gray mb-2">${bed.patientName}</p>` : ""}
                                                <div class="d-flex gap-1">
                                                    <button class="btn btn-sm btn-light flex-grow-1" data-action="showBedDetails" data-bed-id="${bed.id}">QR</button>
                                                    <button class="btn btn-sm btn-danger" data-action="deleteBed" data-bed-id="${bed.id}">
                                                        <i class="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    `
                                        )
                                        .join("")}
                                </div>
                            `
                            }
                        </div>
                    </div>
                `
                    )
                    .join("")}
            </div>
        `;
    }

    renderAdminDashboard_Beds(filteredBeds) {
        return `
            <div>
                <div class="mb-3">
                    <h2 class="h5 font-bold text-gray">Gestión de Camas</h2>
                </div>

                <div class="bg-white rounded-2xl p-3 shadow-sm mb-3">
                    <div class="d-flex flex-column flex-sm-row gap-2">
                        <div class="flex-grow-1 input-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="searchInput" class="form-input form-control" placeholder="Buscar por cama, paciente o habitación..." value="${this.searchTerm}">
                        </div>
                        <div class="input-icon">
                            <i class="fas fa-filter"></i>
                            <select id="filterSelect" class="form-input form-control" style="padding-left: 36px;">
                                <option value="all">Todos los estados</option>
                                <option value="active">Ocupadas</option>
                                <option value="available">Disponibles</option>
                                <option value="discharged">Alta dada</option>
                            </select>
                        </div>
                    </div>
                </div>

                ${
                    filteredBeds.length === 0
                        ? '<div class="text-center py-5 bg-white rounded-2xl"><i class="fas fa-bed text-gray" style="font-size: 64px; opacity: 0.3;"></i><p class="text-gray mt-3">No se encontraron camas</p></div>'
                        : filteredBeds
                              .map(
                                  (bed) =>
                                      `
                            <div class="bg-white rounded-2xl shadow-sm overflow-hidden mb-3 ${bed.alert ? "border-2 border-warning" : ""}">
                                <div class="p-3 ${bed.alert ? "bg-warning bg-opacity-10" : bed.status === "active" ? "bg-info bg-opacity-10" : bed.status === "discharged" ? "bg-light" : "bg-success bg-opacity-10"}">
                                    <div class="d-flex align-items-center justify-content-between">
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="flex-center" style="width: 48px; height: 48px; background-color: ${bed.status === "active" ? "#14b8a6" : bed.status === "discharged" ? "#9ca3af" : "#22c55e"}; border-radius: 12px; color: white;">
                                                <i class="fas fa-bed"></i>
                                            </div>
                                            <div>
                                                <p class="font-bold text-gray mb-0">Cama ${bed.id}</p>
                                                <p class="text-sm text-gray mb-0">${bed.roomName}</p>
                                            </div>
                                        </div>
                                        <div class="d-flex align-items-center gap-2">
                                            ${bed.alert ? '<span class="alert-badge">Alerta</span>' : ""}
                                            <span class="badge" style="background-color: ${bed.status === "active" ? "#d1fae5" : bed.status === "discharged" ? "#e5e7eb" : "#dcfce7"}; color: ${bed.status === "active" ? "#14b8a6" : bed.status === "discharged" ? "#6b7280" : "#22c55e"};">
                                                ${bed.status === "active" ? "Ocupada" : bed.status === "discharged" ? "Alta" : "Disponible"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div class="p-3">
                                    ${
                                        bed.status === "active"
                                            ? `
                                        <div class="row g-2 mb-3 text-sm">
                                            <div class="col-6">
                                                <p class="text-gray-500 mb-0">Paciente</p>
                                                <p class="font-medium text-gray mb-0">${bed.patientName}</p>
                                            </div>
                                            <div class="col-6">
                                                <p class="text-gray-500 mb-0">Edad</p>
                                                <p class="font-medium text-gray mb-0">${bed.patientAge ? bed.patientAge + " años" : "-"}</p>
                                            </div>
                                            <div class="col-6">
                                                <p class="text-gray-500 mb-0">Diagnóstico</p>
                                                <p class="font-medium text-gray mb-0">${bed.patientDiagnosis || "-"}</p>
                                            </div>
                                            <div class="col-6">
                                                <p class="text-gray-500 mb-0">Ingreso</p>
                                                <p class="font-medium text-gray mb-0">${bed.admissionDate || "-"}</p>
                                            </div>
                                        </div>

                                        <div class="mb-3">
                                            <label class="form-label text-sm font-medium text-gray">Enfermero Asignado</label>
                                            <select class="form-control" data-action="assignNurse" data-bed-id="${bed.id}">
                                                <option value="">Sin asignar</option>
                                                ${this.nurses
                                                    .filter((n) => n.active)
                                                    .map((nurse) => `<option value="${nurse.id}" ${bed.nurseId === nurse.id ? 'selected' : ''}>${nurse.name} - ${nurse.shift}</option>`)
                                                    .join("")}
                                            </select>
                                        </div>

                                        <div class="d-flex gap-2">
                                            <button class="btn btn-sm btn-info text-white flex-grow-1" data-action="showBedDetails" data-bed-id="${bed.id}">
                                                <i class="fas fa-qrcode"></i> QR
                                            </button>
                                            <button class="btn btn-sm btn-warning text-white flex-grow-1" data-action="dischargePatient" data-bed-id="${bed.id}">
                                                <i class="fas fa-sign-out-alt"></i> Dar de Alta
                                            </button>
                                            ${bed.alert ? '<button class="btn btn-sm btn-danger flex-grow-1" data-bed-id="' + bed.id + '" data-action="clearAlert">Atender</button>' : ""}
                                        </div>
                                    `
                                            : bed.status === "available"
                                            ? `<button class="btn btn-success w-100" data-action="openPatientModal" data-bed-id="${bed.id}">
                                                <i class="fas fa-user-plus"></i> Agregar Paciente
                                            </button>`
                                            : `<button class="btn btn-secondary w-100" data-action="markAvailable" data-bed-id="${bed.id}">
                                                Marcar como Disponible
                                            </button>`
                                    }
                                </div>
                            </div>
                        `
                              )
                              .join("")
                }
            </div>
        `;
    }

    renderAdminDashboard_Nurses() {
        return `
            <div>
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <h2 class="h5 font-bold text-gray mb-0">Gestión de Enfermeros</h2>
                    <button class="btn btn-sm text-white" style="background-color: #a855f7;" data-action="openNurseModal">
                        <i class="fas fa-plus"></i> Nuevo
                    </button>
                </div>

                <div class="row g-3">
                    ${this.nurses
                        .map(
                            (nurse) => {
                                const assignedCount = this.rooms.reduce(
                                    (acc, room) =>
                                        acc + room.beds.filter((bed) => bed.nurseId === nurse.id && bed.status === "active").length,
                                    0
                                );

                                return `
                        <div class="col-12 col-sm-6">
                            <div class="bg-white rounded-2xl shadow-sm overflow-hidden ${!nurse.active ? "opacity-60" : ""}">
                                <div class="p-3 ${nurse.active ? "bg-light" : "bg-gray-100"}">
                                    <div class="d-flex align-items-center justify-content-between">
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="flex-center" style="width: 48px; height: 48px; background-color: ${nurse.active ? "#a855f7" : "#9ca3af"}; border-radius: 12px; color: white;">
                                                <i class="fas fa-user"></i>
                                            </div>
                                            <div>
                                                <p class="font-bold text-gray mb-0">${nurse.name}</p>
                                                <p class="text-sm text-gray mb-0">${nurse.specialty}</p>
                                            </div>
                                        </div>
                                        <div class="d-flex gap-1">
                                            <button class="btn btn-sm btn-light" data-action="editNurse" data-nurse-id="${nurse.id}">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="btn btn-sm btn-light" data-action="deleteNurse" data-nurse-id="${nurse.id}">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div class="p-3">
                                    <div class="row g-2 text-sm mb-3">
                                        <div class="col-6">
                                            <p class="text-gray-500 mb-0">Turno</p>
                                            <p class="font-medium text-gray mb-0">${nurse.shift}</p>
                                        </div>
                                        <div class="col-6">
                                            <p class="text-gray-500 mb-0">Camas Asignadas</p>
                                            <p class="font-medium" style="color: #a855f7; margin-bottom: 0;">${assignedCount}</p>
                                        </div>
                                        <div class="col-6">
                                            <p class="text-gray-500 mb-0">Email</p>
                                            <p class="font-medium text-gray mb-0 text-truncate">${nurse.email}</p>
                                        </div>
                                        <div class="col-6">
                                            <p class="text-gray-500 mb-0">Teléfono</p>
                                            <p class="font-medium text-gray mb-0">${nurse.phone}</p>
                                        </div>
                                    </div>

                                    <div class="d-flex align-items-center justify-content-between pt-2 border-top">
                                        <span class="text-sm text-gray">Estado</span>
                                        <label class="toggle-switch">
                                            <input type="checkbox" ${nurse.active ? "checked" : ""} data-action="toggleNurseStatus" data-nurse-id="${nurse.id}">
                                            <span class="toggle-slider"></span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                            }
                        )
                        .join("")}
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Dev Landing
        document.getElementById("btnQRScan")?.addEventListener("click", () => this.simulatePatientQRScan());
        document.getElementById("btnStaffLogin")?.addEventListener("click", () => this.navigateTo("staff-login"));
        document.getElementById("offlineToggle")?.addEventListener("change", (e) => {
            this.isOffline = e.target.checked;
            this.updateWifiIcon();
            this.render();
        });

        // Patient Bed
        document.getElementById("helpButton")?.addEventListener("click", () => {
            if (this.helpCooldown === 0) this.handleHelpRequest();
        });
        document.getElementById("btnBackDev")?.addEventListener("click", () => this.navigateTo("dev-landing"));
        document.getElementById("btnBackDev2")?.addEventListener("click", () => this.navigateTo("dev-landing"));

        // Staff Login
        document.getElementById("loginForm")?.addEventListener("submit", (e) => this.handleLogin(e));
        document.getElementById("btnBackLogin")?.addEventListener("click", () => this.navigateTo("dev-landing"));

        // Nurse Dashboard
        document.getElementById("btnLogout")?.addEventListener("click", () => this.handleLogout());
        document.getElementById("shiftToggle")?.addEventListener("change", (e) => {
            this.shiftActive = e.target.checked;
            this.render();
        });
        document.getElementById("btnScan")?.addEventListener("click", () => alert("Scanner Modal"));
        document.querySelectorAll("[data-action='clearAlert']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.clearAlert(bedId);
            });
        });

        // Admin Dashboard - Tabs
        document.querySelectorAll(".tab-button").forEach((btn) => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".tab-button").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                this.adminTab = btn.getAttribute("data-tab");
                this.render();
            });
        });

        // Search and Filter
        document.getElementById("searchInput")?.addEventListener("input", (e) => {
            this.searchTerm = e.target.value;
            this.render();
        });

        document.getElementById("filterSelect")?.addEventListener("change", (e) => {
            this.filterStatus = e.target.value;
            this.render();
        });

        // Modal Close Buttons
        document.querySelectorAll("[data-action='closeBedModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeBedModal());
        });
        document.querySelectorAll("[data-action='closeRoomModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeRoomModal());
        });
        document.querySelectorAll("[data-action='closeAddBedModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeAddBedModal());
        });
        document.querySelectorAll("[data-action='closeNurseModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeNurseModal());
        });
        document.querySelectorAll("[data-action='closePatientModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closePatientModal());
        });
        document.querySelectorAll("[data-action='closeConfirmModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeConfirmModal());
        });

        // Modals - Open
        document.querySelectorAll("[data-action='openRoomModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.openRoomModal());
        });
        document.querySelectorAll("[data-action='openAddBedModal']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const roomId = btn.getAttribute("data-room-id");
                this.currentEditRoomId = roomId;
                this.openAddBedModal();
            });
        });
        document.querySelectorAll("[data-action='openNurseModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.openNurseModal());
        });
        document.querySelectorAll("[data-action='openPatientModal']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.currentPatientBedId = bedId;
                this.openPatientModal();
            });
        });

        // Show Details / QR
        document.querySelectorAll("[data-action='showBedDetails']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.showBedDetails(bedId);
            });
        });

        // Edit & Delete
        document.querySelectorAll("[data-action='editRoom']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const roomId = btn.getAttribute("data-room-id");
                this.editRoom(roomId);
            });
        });
        document.querySelectorAll("[data-action='deleteRoom']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const roomId = btn.getAttribute("data-room-id");
                this.confirmDelete("room", roomId);
            });
        });
        document.querySelectorAll("[data-action='deleteBed']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.confirmDelete("bed", bedId);
            });
        });
        document.querySelectorAll("[data-action='editNurse']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const nurseId = btn.getAttribute("data-nurse-id");
                this.editNurse(nurseId);
            });
        });
        document.querySelectorAll("[data-action='deleteNurse']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const nurseId = btn.getAttribute("data-nurse-id");
                this.confirmDelete("nurse", nurseId);
            });
        });

        // Other Actions
        document.querySelectorAll("[data-action='dischargePatient']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.dischargePatient(bedId);
            });
        });
        document.querySelectorAll("[data-action='markAvailable']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const bedId = btn.getAttribute("data-bed-id");
                this.markBedAvailable(bedId);
            });
        });
        document.querySelectorAll("[data-action='assignNurse']").forEach((select) => {
            select.addEventListener("change", (e) => {
                const bedId = select.getAttribute("data-bed-id");
                const nurseId = e.target.value;
                this.assignNurseToBed(bedId, nurseId);
            });
        });
        document.querySelectorAll("[data-action='toggleNurseStatus']").forEach((checkbox) => {
            checkbox.addEventListener("change", (e) => {
                const nurseId = checkbox.getAttribute("data-nurse-id");
                this.toggleNurseStatus(nurseId);
            });
        });

        // Form Submissions
        document.getElementById("roomForm")?.addEventListener("submit", (e) => this.handleRoomSubmit(e));
        document.getElementById("addBedForm")?.addEventListener("submit", (e) => this.handleAddBedSubmit(e));
        document.getElementById("nurseForm")?.addEventListener("submit", (e) => this.handleNurseSubmit(e));
        document.getElementById("patientForm")?.addEventListener("submit", (e) => this.handlePatientSubmit(e));
        document.getElementById("confirmBtn")?.addEventListener("click", () => this.handleConfirmDelete());
    }

    updateWifiIcon() {
        const icon = document.getElementById("wifiIcon");
        if (icon) {
            icon.className = this.isOffline ? "fas fa-wifi-off text-danger" : "fas fa-wifi text-success";
        }
    }

    // Modal Management
    openRoomModal(roomId = null) {
        const modal = document.getElementById("roomModal");
        const form = document.getElementById("roomForm");
        if (roomId) {
            const room = this.rooms.find(r => r.id == roomId);
            if (room) {
                document.getElementById("roomModalTitle").textContent = "Editar Habitación";
                document.getElementById("roomName").value = room.name;
                document.getElementById("roomFloor").value = room.floor;
                form.dataset.roomId = roomId;
            }
        } else {
            document.getElementById("roomModalTitle").textContent = "Nueva Habitación";
            form.reset();
            delete form.dataset.roomId;
        }
        if (modal) modal.style.display = "flex";
    }

    closeRoomModal() {
        const modal = document.getElementById("roomModal");
        if (modal) modal.style.display = "none";
    }

    openAddBedModal() {
        const modal = document.getElementById("addBedModal");
        const form = document.getElementById("addBedForm");
        form.reset();
        if (modal) modal.style.display = "flex";
    }

    closeAddBedModal() {
        const modal = document.getElementById("addBedModal");
        if (modal) modal.style.display = "none";
    }

    openNurseModal(nurseId = null) {
        const modal = document.getElementById("nurseModal");
        const form = document.getElementById("nurseForm");
        if (nurseId) {
            const nurse = this.nurses.find(n => n.id == nurseId);
            if (nurse) {
                document.getElementById("nurseModalTitle").textContent = "Editar Enfermero";
                document.getElementById("nurseName").value = nurse.name;
                document.getElementById("nurseEmail").value = nurse.email;
                document.getElementById("nursePhone").value = nurse.phone;
                document.getElementById("nurseShift").value = nurse.shift;
                document.getElementById("nurseSpecialty").value = nurse.specialty;
                form.dataset.nurseId = nurseId;
            }
        } else {
            document.getElementById("nurseModalTitle").textContent = "Nuevo Enfermero";
            form.reset();
            delete form.dataset.nurseId;
        }
        if (modal) modal.style.display = "flex";
    }

    closeNurseModal() {
        const modal = document.getElementById("nurseModal");
        if (modal) modal.style.display = "none";
    }

    openPatientModal() {
        const modal = document.getElementById("patientModal");
        const form = document.getElementById("patientForm");
        form.reset();
        if (modal) modal.style.display = "flex";
    }

    closePatientModal() {
        const modal = document.getElementById("patientModal");
        if (modal) modal.style.display = "none";
    }

    closeBedModal() {
        const modal = document.getElementById("bedDetailsModal");
        if (modal) modal.style.display = "none";
    }

    closeConfirmModal() {
        const modal = document.getElementById("confirmModal");
        if (modal) modal.style.display = "none";
    }

    showBedDetails(bedId) {
        const bed = this.getBedById(bedId);
        if (!bed) return;

        const content = document.getElementById("bedDetailsContent");
        const qrCode = `[QR CODE]\n${bed.id}`;
        
        if (content) {
            content.innerHTML = `
                <div class="text-center">
                    <div style="width: 200px; height: 200px; background-color: #f3f4f6; border-radius: 12px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
                        <div class="text-center">
                            <i class="fas fa-qrcode" style="font-size: 80px; color: #14b8a6; margin-bottom: 12px;"></i>
                            <p class="font-bold text-gray">Cama ${bed.id}</p>
                        </div>
                    </div>
                    <p class="text-gray mb-2"><span class="font-medium">Paciente:</span> ${bed.patientName || "Sin asignar"}</p>
                    <p class="text-gray mb-2"><span class="font-medium">Estado:</span> ${bed.status === "active" ? "Ocupada" : bed.status === "discharged" ? "Alta" : "Disponible"}</p>
                    ${bed.patientDiagnosis ? `<p class="text-gray mb-3"><span class="font-medium">Diagnóstico:</span> ${bed.patientDiagnosis}</p>` : ""}
                    <button class="btn text-white w-100" style="background-color: #14b8a6;" data-action="closeBedModal">
                        Cerrar
                    </button>
                </div>
            `;
        }

        const modal = document.getElementById("bedDetailsModal");
        if (modal) modal.style.display = "flex";

        // Re-attach close button listener
        document.querySelectorAll("[data-action='closeBedModal']").forEach((btn) => {
            btn.addEventListener("click", () => this.closeBedModal());
        });
    }

    // Form Handlers
    handleRoomSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const name = document.getElementById("roomName").value;
        const floor = document.getElementById("roomFloor").value;
        const roomId = form.dataset.roomId;

        if (roomId) {
            const room = this.rooms.find(r => r.id == roomId);
            if (room) {
                room.name = name;
                room.floor = floor;
            }
        } else {
            const newRoom = {
                id: this.rooms.length + 1,
                name,
                floor,
                beds: []
            };
            this.rooms.push(newRoom);
        }

        this.closeRoomModal();
        this.render();
    }

    handleAddBedSubmit(e) {
        e.preventDefault();
        const bedId = document.getElementById("bedId").value;
        const roomId = this.currentEditRoomId;

        const room = this.rooms.find(r => r.id == roomId);
        if (room) {
            const newBed = {
                id: bedId,
                patientName: "",
                patientAge: null,
                patientDiagnosis: "",
                status: "available",
                alert: false,
                nurseId: null,
                admissionDate: null
            };
            room.beds.push(newBed);
        }

        this.closeAddBedModal();
        this.render();
    }

    handleNurseSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const name = document.getElementById("nurseName").value;
        const email = document.getElementById("nurseEmail").value;
        const phone = document.getElementById("nursePhone").value;
        const shift = document.getElementById("nurseShift").value;
        const specialty = document.getElementById("nurseSpecialty").value;
        const nurseId = form.dataset.nurseId;

        if (nurseId) {
            const nurse = this.nurses.find(n => n.id == nurseId);
            if (nurse) {
                nurse.name = name;
                nurse.email = email;
                nurse.phone = phone;
                nurse.shift = shift;
                nurse.specialty = specialty;
            }
        } else {
            const newNurse = {
                id: Math.max(...this.nurses.map(n => n.id)) + 1,
                name,
                email,
                phone,
                shift,
                specialty,
                active: true
            };
            this.nurses.push(newNurse);
        }

        this.closeNurseModal();
        this.render();
    }

    handlePatientSubmit(e) {
        e.preventDefault();
        const bedId = this.currentPatientBedId;
        const name = document.getElementById("patientName").value;
        const age = document.getElementById("patientAge").value;
        const diagnosis = document.getElementById("patientDiagnosis").value;
        const admissionDate = document.getElementById("patientAdmissionDate").value;
        const nurseId = document.getElementById("patientNurse").value;

        const bed = this.getBedById(bedId);
        if (bed) {
            bed.patientName = name;
            bed.patientAge = parseInt(age);
            bed.patientDiagnosis = diagnosis;
            bed.status = "active";
            bed.admissionDate = admissionDate;
            bed.nurseId = nurseId ? parseInt(nurseId) : null;
        }

        this.closePatientModal();
        this.render();
    }

    // Action Handlers
    editRoom(roomId) {
        this.openRoomModal(roomId);
    }

    editNurse(nurseId) {
        this.openNurseModal(nurseId);
    }

    deleteRoom(roomId) {
        this.rooms = this.rooms.filter(r => r.id != roomId);
        this.render();
    }

    deleteBed(bedId) {
        this.rooms = this.rooms.map(room => ({
            ...room,
            beds: room.beds.filter(b => b.id !== bedId)
        }));
        this.render();
    }

    deleteNurse(nurseId) {
        this.nurses = this.nurses.filter(n => n.id != nurseId);
        this.render();
    }

    confirmDelete(type, id) {
        this.deleteType = type;
        this.deleteId = id;

        const modal = document.getElementById("confirmModal");
        const title = document.getElementById("confirmTitle");
        const message = document.getElementById("confirmMessage");

        let typeLabel = type === "room" ? "habitación" : type === "bed" ? "cama" : "enfermero";

        title.textContent = `¿Eliminar ${typeLabel}?`;
        message.textContent = `Esta acción no se puede deshacer y se eliminarán todos los datos asociados.`;

        if (modal) modal.style.display = "flex";
    }

    handleConfirmDelete() {
        if (this.deleteType === "room") this.deleteRoom(this.deleteId);
        else if (this.deleteType === "bed") this.deleteBed(this.deleteId);
        else if (this.deleteType === "nurse") this.deleteNurse(this.deleteId);

        this.closeConfirmModal();
    }

    dischargePatient(bedId) {
        const bed = this.getBedById(bedId);
        if (bed) {
            bed.status = "discharged";
            bed.patientName = "";
            bed.patientAge = null;
            bed.patientDiagnosis = "";
            bed.nurseId = null;
            bed.admissionDate = null;
            bed.alert = false;
        }
        this.render();
    }

    markBedAvailable(bedId) {
        const bed = this.getBedById(bedId);
        if (bed) {
            bed.status = "available";
            bed.patientName = "";
            bed.patientAge = null;
            bed.patientDiagnosis = "";
            bed.nurseId = null;
            bed.admissionDate = null;
            bed.alert = false;
        }
        this.render();
    }

    assignNurseToBed(bedId, nurseId) {
        const bed = this.getBedById(bedId);
        if (bed) {
            bed.nurseId = nurseId ? parseInt(nurseId) : null;
        }
        this.render();
    }

    toggleNurseStatus(nurseId) {
        const nurse = this.nurses.find(n => n.id == nurseId);
        if (nurse) {
            nurse.active = !nurse.active;
        }
        this.render();
    }
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    new HospitalApp();
});
