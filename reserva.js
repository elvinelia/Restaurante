document.addEventListener('DOMContentLoaded', function() {
    const fecha = document.getElementById('fecha');
    if (fecha) {
        fecha.min = new Date().toISOString().split('T')[0];
    }

    const form = document.getElementById('reservationForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(form);
            const reservationData = {};
            formData.forEach((value, key) => {
                reservationData[key] = value;
            });

            let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
            reservas.push(reservationData);
            localStorage.setItem("reservas", JSON.stringify(reservas));

            const successMessage = document.getElementById('successMessage');
            if (successMessage) {
                successMessage.style.display = 'block';
                setTimeout(() => {
                    successMessage.style.display = 'none';
                }, 5000);

                successMessage.scrollIntoView({ behavior: 'smooth' });
            }

            this.reset();
        });
    }
});
