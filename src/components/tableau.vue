<template>
  <section class="custom-table">
    <header class="table-header">
      <div>
        <span class="table-eyebrow">Liste</span>
        <h3>{{ title }}</h3>
        <p>{{ filteredData.length }} élément(s) affiché(s)</p>
      </div>
      <div class="table-actions">
        <label class="search-bar">
          <font-awesome-icon :icon="faMagnifyingGlass" />
          <input
            v-model="searchTerm"
            type="search"
            placeholder="Rechercher..."
            aria-label="Rechercher dans le tableau"
          />
        </label>
        <button class="add-btn" type="button" @click="openModal">
          <font-awesome-icon :icon="faPlus" />
          Ajouter
        </button>
      </div>
    </header>

    <Modal
      v-model="showModal"
      :title="`${isEditing ? 'Modifier' : 'Ajouter'} ${title}`"
      size="large"
    >
        <form @submit.prevent="handleSubmit">
          <div class="form-fields" :class="{ 'two-columns': formFields.length > 5 }">
            <div v-for="(field, index) in formFields" :key="index" class="form-group">
              <label :for="field.name">{{ field.label }}</label>
              <input v-if="['text', 'number', 'email', 'password'].includes(field.type)" 
                     v-model="formData[field.name]" 
                     :type="field.type" 
                     :id="field.name" 
                     :placeholder="field.placeholder" 
              />
              <textarea v-else-if="field.type === 'textarea'" v-model="formData[field.name]" :id="field.name" :placeholder="field.placeholder" class="form-textarea"></textarea>
              <select v-else-if="field.type === 'select'" v-model="formData[field.name]" :id="field.name" class="form-select">
                <option v-for="(option, index) in field.options" :key="index" :value="option.value">{{ option.text }}</option>
              </select>
              <div v-else-if="field.type === 'checkbox'">
                <input v-model="formData[field.name]" :id="field.name" type="checkbox" />
                <label :for="field.name">{{ field.label }}</label>
              </div>
              <div v-else-if="field.type === 'radio'">
                <div v-for="(option, index) in field.options" :key="index">
                  <input v-model="formData[field.name]" :id="option.value" type="radio" :value="option.value" />
                  <label :for="option.value">{{ option.label }}</label>
                </div>
              </div>
              <input v-else-if="field.type === 'date'" v-model="formData[field.name]" :id="field.name" type="date" />
              <input v-else-if="field.type === 'time'" v-model="formData[field.name]" :id="field.name" type="time" />
              <input v-else-if="field.type === 'file'" :id="field.name" type="file" @change="handleFileUpload($event, field.name)" />
              <div v-if="errors[field.name]" class="error">{{ errors[field.name] }}</div>
            </div>
          </div>
          <button class="submit-btn" type="submit">
            {{ isEditing ? "Enregistrer les modifications" : "Ajouter" }}
          </button>
        </form>
    </Modal>

    <div class="table-responsive">
      <table>
      <thead>
        <tr>
          <th v-for="(column, index) in columns" :key="index">{{ column.label }}</th>
        </tr>
      </thead>
      <tbody v-if="filteredData.length">
        <tr v-for="(row, rowIndex) in filteredData" :key="rowIndex">
          <td v-for="(column, colIndex) in columns" :key="colIndex">
            <span v-if="column.type !== 'action'">{{ row[column.field] }}</span>
            <span v-else class="row-actions">
              <button type="button" aria-label="Voir" @click="handleAction('view', row)">
                <font-awesome-icon :icon="faEye" />
              </button>
              <button type="button" aria-label="Modifier" @click="editData(row)">
                <font-awesome-icon :icon="faPen" />
              </button>
              <button type="button" aria-label="Supprimer" @click="handleAction('delete', row)">
                <font-awesome-icon :icon="faTrash" />
              </button>
            </span>
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr>
          <td :colspan="columns.length" class="empty-state">
            <font-awesome-icon :icon="faInbox" />
            <strong>Aucune donnée trouvée</strong>
            <span>Modifiez votre recherche ou ajoutez un nouvel élément.</span>
          </td>
        </tr>
      </tbody>
      </table>
    </div>
  </section>
</template>

<script>
import Modal from "@/components/Modal.vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faEye,
  faInbox,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";

export default {
  name: "Table",
  components: {
    FontAwesomeIcon,
    Modal,
  },
  data() {
    return {
      showModal: false,
      formData: {},
      isEditing: false,
      searchTerm: "",
      errors: {},
      faEye,
      faInbox,
      faMagnifyingGlass,
      faPen,
      faPlus,
      faTrash,
    };
  },
  computed: {
    filteredData() {
      return (this.data || []).filter(row => {
        return Object.values(row).some(value => String(value).toLowerCase().includes(this.searchTerm.toLowerCase()));
      });
    },
  },
  props: {
    columns: {
      type: Array,
      default: () => [],
    },
    data: {
      type: Array,
      default: () => [],
    },
    title: {
      type: String,
      default: "Tableau",
    },
    formFields: {
      type: Array,
      default: () => [],
    },
  },
  methods: {
    handleAction(action, row) {
      if (action === 'close') this.showModal = false;
      this.$emit("action", { action, row });
    },
    handleFileUpload(event, fieldName) {
      const file = event.target.files[0];
      this.formData[fieldName] = file;
    },
    openModal() {
      this.showModal = true;
      this.isEditing = false;
      this.formData = this.initializeFormData();
    },
    editData(row) {
      this.showModal = true;
      this.isEditing = true;
      this.formData = this.initializeFormData(row);
    },
    validateForm() {
      const errors = {};
      this.formFields.forEach(field => {
        if (field.required && !this.formData[field.name]) errors[field.name] = `${field.label} est requis.`;
        if (field.type === 'email' && this.formData[field.name] && !this.validateEmail(this.formData[field.name]))
          errors[field.name] = 'Email invalide.';
      });
      return errors;
    },
    validateEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    },
    handleSubmit() {
      const errors = this.validateForm();
      if (Object.keys(errors).length) {
        this.errors = errors;
        return;
      }
      this.isEditing ? this.$emit("edit-data", { ...this.formData, id: this.formData.id }) : this.$emit("add-data", this.formData);
    },
    closeModal() {
      this.showModal = false;
      this.formData = {};
    },
    initializeFormData(row = {}) {
      const formData = {};
      this.formFields.forEach(field => {
        const defaultValue =
          field.type === "select" ? field.options?.[0]?.value ?? "" : "";
        formData[field.name] = row[field.name] ?? defaultValue;
      });
      if (row.id) formData.id = row.id;
      return formData;
    },
  },
};
</script>

<style scoped>
.custom-table {
  overflow: hidden;
  border: 1px solid #eceaf2;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 10px 32px rgba(31, 41, 55, 0.07);
}
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #eceaf2;
}
.table-eyebrow {
  color: #6932f9;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.table-header h3 {
  margin: 0.15rem 0 0;
  color: #24176b;
  font-size: 1.35rem;
  font-weight: 700;
}
.table-header p {
  margin: 0.2rem 0 0;
  color: #7a8192;
  font-size: 0.82rem;
}
.table-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.search-bar {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 220px;
  padding: 0 0.8rem;
  border: 1px solid #dedbe8;
  border-radius: 10px;
  color: #7a8192;
  background: #faf9fc;
}
.search-bar:focus-within {
  border-color: #6932f9;
  box-shadow: 0 0 0 3px rgba(105, 50, 249, 0.12);
}
.search-bar input {
  width: 100%;
  padding: 0.65rem 0;
  border: 0;
  outline: 0;
  background: transparent;
}
.add-btn,
.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  border: none;
  border-radius: 10px;
  color: #ffffff;
  background: #6932f9;
  font-weight: 600;
  cursor: pointer;
}
.add-btn {
  padding: 0.68rem 1rem;
}
.submit-btn {
  width: 100%;
  margin-top: 1.25rem;
  padding: 0.85rem;
}
.add-btn:hover,
.submit-btn:hover {
  background: #5425df;
}
.table-responsive {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: 0.9rem 1.5rem;
  text-align: left;
  border-bottom: 1px solid #f0eef5;
}
th {
  color: #6b7280;
  background: #faf9fc;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.035em;
  text-transform: uppercase;
}
tbody tr:hover {
  background: #fcfbff;
}
.row-actions {
  display: flex;
  gap: 0.35rem;
}
.row-actions button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 9px;
  color: #5f6677;
  background: #f3f1f8;
  cursor: pointer;
}
.row-actions button:hover {
  color: #6932f9;
  background: #ede8ff;
}
.empty-state {
  padding: 3.5rem 1rem;
  text-align: center;
  color: #7a8192;
}
.empty-state svg {
  display: block;
  margin: 0 auto 0.75rem;
  color: #b9b3cc;
  font-size: 2rem;
}
.empty-state strong,
.empty-state span {
  display: block;
}
.empty-state strong {
  color: #4b5563;
}
.form-fields {
  display: grid;
  gap: 1rem;
}
.form-fields.two-columns {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.form-group label {
  display: block;
  margin-bottom: 0.35rem;
  color: #4b5563;
  font-size: 0.88rem;
  font-weight: 600;
}
.form-group input:not([type="checkbox"]):not([type="radio"]),
.form-select,
.form-textarea {
  width: 100%;
  padding: 0.72rem 0.85rem;
  border: 1px solid #dcd8e6;
  border-radius: 10px;
  outline: none;
  background: #ffffff;
  font-size: 0.95rem;
}
.form-group input:focus,
.form-select:focus,
.form-textarea:focus {
  border-color: #6932f9;
  box-shadow: 0 0 0 3px rgba(105, 50, 249, 0.12);
}
.error {
  margin-top: 0.35rem;
  color: #b42318;
  font-size: 0.82rem;
}
@media (max-width: 700px) {
  .table-header {
    align-items: stretch;
    flex-direction: column;
  }
  .table-actions {
    align-items: stretch;
    flex-direction: column;
  }
  .search-bar {
    min-width: 0;
  }
  .form-fields.two-columns {
    grid-template-columns: 1fr;
  }
  th,
  td {
    padding: 0.8rem 1rem;
  }
}
</style>
