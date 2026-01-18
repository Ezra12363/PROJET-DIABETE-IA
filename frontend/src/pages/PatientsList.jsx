import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  TablePagination,
  Checkbox,
  TextField,
  Button,
  Toolbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { patientsAPI } from '../services/api_backend';
import { useLanguage } from '../contexts/LanguageContext';

const PatientsList = () => {
  const { t } = useLanguage();
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    const filtered = patients.filter(patient =>
      patient.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.sexe.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPatients(filtered);
    setPage(0);
  }, [patients, searchTerm]);

  const fetchPatients = async () => {
    try {
      const response = await patientsAPI.getAll();
      // Ensure patients is always an array
      const patientsData = Array.isArray(response.data) ? response.data : [];
      setPatients(patientsData);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
      setError(t('Failed to load patients. Please try again.'));
      setPatients([]); // Ensure patients is an array even on error
    } finally {
      setLoading(false);
    }
  };

  const getPredictionLabel = (prediction) => {
    if (prediction === null || prediction === undefined) return t('Not Predicted');
    return prediction === 1 ? t('Diabetic') : t('Non-Diabetic');
  };

  const getPredictionColor = (prediction) => {
    if (prediction === null || prediction === undefined) return 'default';
    return prediction === 1 ? 'error' : 'success';
  };

  const isSelected = (id) => selectedRows.some(row => row.id === id);

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setViewModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await patientsAPI.delete(id);
      setPatients(patients.filter(p => p.id !== id));
      setSelectedRows(selectedRows.filter(row => row.id !== id));
      setError('');
    } catch (err) {
      console.error('Failed to delete patient:', err);
      setError(t('Failed to delete patient. Please try again.'));
    }
    setConfirmDialogOpen(false);
  };

  const handleDeletePatient = (patient) => {
    setSelectedPatient(patient);
    setConfirmAction(() => () => handleDelete(patient.id));
    setConfirmDialogOpen(true);
  };

  const handleBulkDelete = () => {
    setConfirmAction(() => confirmBulkDelete);
    setConfirmDialogOpen(true);
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(row => patientsAPI.delete(row.id)));
      setPatients(patients.filter(p => !selectedRows.some(row => row.id === p.id)));
      setSelectedRows([]);
      setError('');
    } catch (err) {
      console.error('Failed to delete patients:', err);
      setError(t('Failed to delete some patients. Please try again.'));
    }
    setConfirmDialogOpen(false);
  };

  const exportSelectedRows = () => {
    if (selectedRows.length === 0) {
      alert(t('Select at least one patient!'));
      return;
    }

    const ws = XLSX.utils.json_to_sheet(selectedRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Patients");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer]), "patients_export.xlsx");
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom component="div">
        {t('Patients List')}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {t('View and manage all patient records and their diabetes predictions.')}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Toolbar sx={{ mb: 2 }}>
        <TextField
          label={t('Search by name, first name or gender')}
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mr: 2, minWidth: 300 }}
        />
        {selectedRows.length > 0 && (
          <>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleBulkDelete}
              sx={{ mr: 1 }}
            >
              {t('Delete')} ({selectedRows.length})
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<FileDownloadIcon />}
              onClick={exportSelectedRows}
              sx={{ mr: 1 }}
            >
              {t('Export Excel')}
            </Button>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<EditIcon />}
              onClick={() => {
                // TODO: Implement bulk edit
                console.log('Edit selected:', selectedRows);
              }}
            >
              {t('Edit')}
            </Button>
          </>
        )}
      </Toolbar>

      <TableContainer component={Paper} elevation={3}>
        <Table sx={{ minWidth: 650 }} aria-label="patients table">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selectedRows.length > 0 && selectedRows.length < patients.length}
                  checked={patients.length > 0 && selectedRows.length === patients.length}
                  onChange={(event) => {
                    if (event.target.checked) {
                      setSelectedRows(patients);
                    } else {
                      setSelectedRows([]);
                    }
                  }}
                />
              </TableCell>
              <TableCell>{t('ID(UUID)')}</TableCell>
              <TableCell>{t('Last Name')}</TableCell>
              <TableCell>{t('First Name')}</TableCell>
              <TableCell>{t('Age')}</TableCell>
              <TableCell>{t('Gender')}</TableCell>
              <TableCell>{t('Glucose (mg/dL)')}</TableCell>
              <TableCell>{t('BMI')}</TableCell>
              <TableCell>{t('Systolic BP')}</TableCell>
              <TableCell>{t('Diastolic BP')}</TableCell>
              <TableCell>{t('Antecedents')}</TableCell>
              <TableCell>{t('Prediction')}</TableCell>
              <TableCell>{t('Actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} align="center">
                  <Typography variant="body2" color="text.secondary">
                    {t('No patients found.')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredPatients
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((patient) => (
                <TableRow
                  key={patient.id}
                  sx={{
                    '&:last-child td, &:last-child th': { border: 0 },
                    '&:hover': { backgroundColor: 'action.hover' }
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected(patient.id)}
                      onChange={(event) => {
                        if (event.target.checked) {
                          setSelectedRows([...selectedRows, patient]);
                        } else {
                          setSelectedRows(selectedRows.filter(row => row.id !== patient.id));
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell component="th" scope="row">
                    {patient.id}
                  </TableCell>
                  <TableCell>{patient.nom}</TableCell>
                  <TableCell>{patient.prenom}</TableCell>
                  <TableCell>{patient.age}</TableCell>
                  <TableCell>{patient.sexe}</TableCell>
                  <TableCell>{patient.glucose}</TableCell>
                  <TableCell>{patient.imc}</TableCell>
                  <TableCell>{patient.tension_sys}</TableCell>
                  <TableCell>{patient.tension_dia}</TableCell>
                  <TableCell>{patient.antecedents}</TableCell>
                  <TableCell>
                    <Chip
                      label={getPredictionLabel(patient.prediction)}
                      color={getPredictionColor(patient.prediction)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      aria-label="view patient details"
                      onClick={() => handleViewPatient(patient)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      aria-label="delete patient"
                      onClick={() => handleDeletePatient(patient)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredPatients.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
      >
        <DialogTitle id="confirm-dialog-title">
          {t('Confirm Action')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-dialog-description">
            {selectedPatient ? t('Do you really want to delete this patient? This action is irreversible.') : t('Do you really want to delete these patients? This action is irreversible.')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)} color="primary">
            {t('Cancel')}
          </Button>
          <Button onClick={confirmAction} color="error" autoFocus>
            {t('Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Patient Modal */}
      <Dialog
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('Patient Details')}</DialogTitle>
        <DialogContent>
          {selectedPatient && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedPatient.nom} {selectedPatient.prenom}
              </Typography>
              <Typography><strong>{t('Age:')}</strong> {selectedPatient.age}</Typography>
              <Typography><strong>{t('Gender:')}</strong> {selectedPatient.sexe}</Typography>
              <Typography><strong>{t('Glucose:')}</strong> {selectedPatient.glucose}</Typography>
              <Typography><strong>{t('BMI:')}</strong> {selectedPatient.imc}</Typography>
              <Typography><strong>{t('Systolic Blood Pressure:')}</strong> {selectedPatient.tension_sys}</Typography>
              <Typography><strong>{t('Diastolic Blood Pressure:')}</strong> {selectedPatient.tension_dia}</Typography>
              <Typography><strong>{t('Antecedents:')}</strong> {selectedPatient.antecedents}</Typography>
              <Typography><strong>{t('Prediction:')}</strong> {getPredictionLabel(selectedPatient.prediction)}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewModalOpen(false)} color="primary">
            {t('Close')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatientsList;
