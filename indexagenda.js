  const db = new Dexie("ContactApp");
        db.version(1).stores({ 
            contacts: "++id, name, phone, email" 
        });

        
        const form = document.querySelector("#new-contact-form");
        const searchInput = document.querySelector("#search-input");
        const nameInput = document.querySelector("#new-contact-name");
        const phoneInput = document.querySelector("#new-contact-phone");
        const emailInput = document.querySelector("#new-contact-email");
        const listEl = document.querySelector("#contacts");

        
        form.onsubmit = async (event) => {
            event.preventDefault();
            
            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const email = emailInput.value.trim();
            
            if (!name) {
                alert("El nombre es obligatorio");
                return;
            }
            
            await db.contacts.add({ name, phone, email });
            await getContacts();
            form.reset();
            nameInput.focus();
        }

       
        searchInput.oninput = () => {
            getContacts(searchInput.value.trim());
        }

        // Mostrar contactos
        const getContacts = async (searchTerm = "") => {
            let allContacts;
            
            if (searchTerm) {
                
                const searchLower = searchTerm.toLowerCase();
                allContacts = await db.contacts
                    .filter(contact => 
                        contact.name.toLowerCase().includes(searchLower) ||
                        contact.phone.toLowerCase().includes(searchTerm) ||
                        contact.email.toLowerCase().includes(searchLower)
                    )
                    .toArray();
            } else {
                allContacts = await db.contacts.orderBy("name").toArray();
            }
            
            if (allContacts.length === 0) {
                listEl.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <p>${searchTerm ? 'No se encontraron contactos' : 'No hay contactos aún. Agrega tu primer contacto.'}</p>
                    </div>
                `;
                return;
            }
            
            listEl.innerHTML = allContacts.map(contact => `
                <div class="contact" data-id="${contact.id}">
                    <div class="contact-name">${contact.name}</div>
                    <div class="contact-info">
                        <div class="contact-phone"><i class="fas fa-phone"></i> ${contact.phone || 'Sin teléfono'}</div>
                        <div class="contact-email"><i class="fas fa-envelope"></i> ${contact.email || 'Sin correo'}</div>
                    </div>
                </div>
            `).join("");
        };

        
        window.onload = () => {
            getContacts();
            
            
            if ("serviceWorker" in navigator) {
                window.addEventListener("load", () => {
                    navigator.serviceWorker.register("./sw.js");
                });
            }
        };