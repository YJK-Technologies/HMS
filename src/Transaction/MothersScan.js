import { useState, useEffect } from "react";
import Select from "react-select";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoadingScreen from '../Loading';
import { showConfirmationToast } from '../ToastConfirmation';
import * as XLSX from "xlsx-js-style";
import CreatableSelect from "react-select/creatable";

const config = require("../Apiconfig");

const ANC_Mothers_ScanScreen = () => {

    const [rowData, setRowData] = useState([]);
    const [maritalStatusDrop, setMaritalStatusdrop] = useState([]);
    const [scanImpression_WeeksDrop, setScanImpression_Weeksdrop] = useState([]);
    const [scanImpression_DaysDrop, setScanImpression_Daysdrop] = useState([]);
    const [SNo, setSNo] = useState('');
    const [FromDate, setFromDate] = useState('');
    const [ToDate, setToDate] = useState('');
    const [FormFSlNo, setFormFSlNo] = useState('');
    const [Name, setName] = useState('');
    const [Address, setAddress] = useState('');
    const [Age, setAge] = useState('');
    const [MaritalStatusDrop, setMaritalStatusDrop] = useState([]);
    const [ServiceDrop, setServiceDrop] = useState([]);
    const [Servicedrop, setServicedrop] = useState([]);
    const [SelectedMaritalStatus, setSelectedMaritalStatus] = useState('');
    const [MaritalStatus, setMaritalStatus] = useState('');
    const [MobileNumber, setMobileNumber] = useState('');
    const [RCHId, setRCHId] = useState('');
    const [No_Of_Children_Male_Female, setNo_Of_Children_Male_Female] = useState('');
    const [ReferredBy, setReferredBy] = useState('');
    const [ReferredTo, setReferredTo] = useState('');
    const [ScanImpression_WeeksDrop, setScanImpression_WeeksDrop] = useState([]);
    const [SelectedScanImpression_Weeks, setSelectedScanImpression_Weeks] = useState('');
    const [ScanImpression_Weeks, setScanImpression_Weeks] = useState('');
    const [ScanImpression_DaysDrop, setScanImpression_DaysDrop] = useState([]);
    const [SelectedScanImpression_Days, setSelectedScanImpression_Days] = useState('');
    const [SelectedService, setSelectedService] = useState('');
    const [ScanImpression_Days, setScanImpression_Days] = useState('');
    const [Service, setService] = useState('');
    const [LMP, setLMP] = useState('');
    const [MTPAdvice, setMTPAdvice] = useState("");
    const [PatientID, setPatientID] = useState("");
    const [Price, setPrice] = useState("");
    const [loading, setLoading] = useState(false);
    const [gridApi, setGridApi] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [editedData, setEditedData] = useState([]);
    const companyName = sessionStorage.getItem('selectedCompanyName');
    const [doctorOptions, setDoctorOptions] = useState([]);
    const navigate = useNavigate();
    const [Genderdrop, setGenderdrop] = useState([]);
    const [GenderDrop, setGenderDrop] = useState([]);
    const [selectedGender, setSelectedGender] = useState('');
    const [gender, setGender] = useState("");

    const [monthly_number, setMonthly_number] = useState("");
    const [husbands_age, setHusbands_age] = useState("");
    const [gravida, setGravida] = useState("");
    const [para, setPara] = useState("");
    const [first_child_age, setFirst_child_age] = useState("");
    const [reason, setReason] = useState("");
    const [scanning_result, setScanning_result] = useState("");
    const [remarks, setRemarks] = useState("");

    const permissions = JSON.parse(sessionStorage.getItem('permissions')) || {};
    const MothersScanPermission = permissions
        .filter(permission => permission.screen_type === 'MothersScan')
        .map(permission => permission.permission_type.toLowerCase());

    useEffect(() => {
        const currentDate = new Date().toISOString().split("T")[0];
        setFromDate(currentDate);
        setToDate(currentDate);
    }, []);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}/getDoctorDropdown`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        company_code: sessionStorage.getItem("selectedCompanyCode"),
                    }),
                });

                if (!response.ok) {
                    throw new Error("Failed to fetch doctors");
                }

                const data = await response.json();

                const formattedOptions = data.map((doc) => ({
                    value: doc.DoctorName,
                    label: `${doc.DoctorID}-${doc.DoctorName}`,
                }));

                setDoctorOptions(formattedOptions);
            } catch (error) {
                console.error("Error fetching doctors:", error);
            }
        };

        fetchDoctors();
    }, []);

    const columnDefs = [
        {
            headerCheckboxSelection: true,
            checkboxSelection: true,
            headerName: "Date Of Procedure",
            field: "DateOfProcedure",
            editable: true,
        },
        {
            headerName: "No",
            field: "No"
        },
        {
            headerName: "Form F S.No",
            field: "FormFSlNo",
            editable: true,
        },
        {
            headerName: "S.No",
            field: "SNo"
        },
        {
            headerName: "Patient ID",
            field: "PatientID",
            editable: true,
        },
        {
            headerName: "Name",
            field: "Name",
            editable: true,
        },
        {
            headerName: "Address",
            field: "Address",
            editable: true,
        },
        {
            headerName: "Age",
            field: "Age",
            editable: true,
        },
        {
            headerName: "Marital Status",
            field: "MaritalStatus",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
                values: maritalStatusDrop
            },
            editable: true,
        },
        {
            headerName: "Types Of Scan",
            field: "Types_of_Scan",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
                values: Servicedrop.map(s => s.ServiceID),
            },
            valueFormatter: (params) => {
                if (!params.value) return "";
                const serviceIds = params.value.toString().split(",");
                const names = serviceIds.map(id => {
                    const service = Servicedrop.find(s => s.ServiceID === id.trim());
                    return service ? service.ServiceName : id;
                });
                return names.join(", ");
            },
            editable: true,
        },
        {
            headerName: "Price",
            field: "Price",
            editable: true,
        },
        {
            headerName: "Mobile Number",
            field: "MobileNumber",
            editable: true,
            cellEditor: 'agTextCellEditor',
            cellEditorParams: {
                useFormatter: true,
                maxLength: 10,
            },
            valueSetter: (params) => {
                if (/^\d*$/.test(params.newValue)) {
                    params.data.MobileNumber = params.newValue;
                    return true;
                }
                return false;
            }
        },
        {
            headerName: "RCH Id",
            field: "RCHId",
            editable: true,
        },
        {
            headerName: "No Of Children Male / Female",
            field: "No_Of_Children_Male_Female",
            editable: true,
        },
        {
            headerName: "Referred Doctor",
            field: "ReferredBy",
            editable: true,
        },
        {
            headerName: "Referred To Sister",
            field: "ReferredTo",
            editable: true,
        },
        {
            headerName: "Scan Impression Weeks",
            field: "ScanImpression_Weeks",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
                values: scanImpression_WeeksDrop
            },
            editable: true,
        },
        {
            headerName: "Scan Impression Days",
            field: "ScanImpression_Days",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
                values: scanImpression_DaysDrop
            },
            editable: true,
        },
        {
            headerName: "LMP",
            field: "LMP",
            editable: true,
        },
        {
            headerName: "MTP Advice",
            field: "MTPAdvice",
            editable: true,
        },
        {
            headerName: "Gender",
            field: "Gender",
            cellEditor: "agSelectCellEditor",
            editable: true,
            cellEditorParams: {
                values: Genderdrop
            },
        },
        {
            headerName: "Monthly Number",
            field: "monthly_number",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 9,
            },
            valueSetter: (params) => {
                const val = params.newValue?.toString().trim() ?? "";
                if (/^\d*$/.test(val)) {
                    params.data.monthly_number = val === "" ? 0 : Number(val);
                    return true;
                }
                toast.warning("Monthly Number accepts numbers only");
                return false;
            },
        },
        {
            headerName: "Husband's Age",
            field: "husbands_age",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 3,
            },
            valueSetter: (params) => {
                const val = params.newValue?.toString().trim() ?? "";
                if (/^\d*$/.test(val)) {
                    params.data.husbands_age = val === "" ? 0 : Number(val);
                    return true;
                }
                toast.warning("Husband's Age accepts numbers only");
                return false;
            },
        },
        {
            headerName: "Gravida",
            field: "gravida",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 20,
            },
        },
        {
            headerName: "Para",
            field: "para",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 20,
            },
        },
        {
            headerName: "Age at First Child",
            field: "first_child_age",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 3,
            },
            valueSetter: (params) => {
                const val = params.newValue?.toString().trim() ?? "";
                if (/^\d*$/.test(val)) {
                    params.data.first_child_age = val === "" ? 0 : Number(val);
                    return true;
                }
                toast.warning("Age at First Child accepts numbers only");
                return false;
            },
        },
        {
            headerName: "Reason",
            field: "reason",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 255,
            },
        },
        {
            headerName: "Scanning Result",
            field: "scanning_result",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 255,
            },
        },
        {
            headerName: "Remarks",
            field: "remarks",
            editable: true,
            cellEditor: "agTextCellEditor",
            cellEditorParams: {
                maxLength: 255,
            },
        },
    ];

    //UseEffects for Dropdown
    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getMaritalStatus`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((data) => {
                const maritalStatus = data.map(option => option.attributedetails_name);
                setMaritalStatusdrop(maritalStatus);
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getWeeks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((data) => {
                const weeks = data.map(option => option.attributedetails_name);
                setScanImpression_Weeksdrop(weeks);
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getDays`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((data) => {
                const weeks = data.map(option => option.attributedetails_name);
                setScanImpression_Daysdrop(weeks);
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/gender`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((data) => {
                const gender = data.map(option => option.attributedetails_name);
                setGenderdrop(gender);
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/GetServiceName`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((data) => {
                setServicedrop(data);
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getMaritalStatus`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((val) => {
                setMaritalStatusDrop(val);
                setSelectedMaritalStatus({ value: "All", label: "All" }); // default All
                setMaritalStatus("All");
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getWeeks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((val) => {
                setScanImpression_WeeksDrop(val);
                setSelectedScanImpression_Weeks({ value: "All", label: "All" }); // default All
                setScanImpression_Weeks("All");
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/getDays`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((val) => {
                setScanImpression_DaysDrop(val);
                setSelectedScanImpression_Days({ value: "All", label: "All" }); // default All
                setScanImpression_Days("All");
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/gender`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((val) => {
                setGenderDrop(val);
                setSelectedGender({ value: "All", label: "All" });
                setGender("All");
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    useEffect(() => {
        const company_code = sessionStorage.getItem('selectedCompanyCode');

        fetch(`${config.apiBaseUrl}/GetServiceName`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company_code })
        })
            .then((data) => data.json())
            .then((val) => {
                setServiceDrop(val);
                setSelectedService({ value: "All", label: "All" });
                setService("All");
            })
            .catch((error) => console.error('Error fetching data:', error));
    }, []);

    const handleChangeMaritalStatus = (SelectedMaritalStatus) => {
        setSelectedMaritalStatus(SelectedMaritalStatus);
        setMaritalStatus(SelectedMaritalStatus ? SelectedMaritalStatus.value : "");
    };

    const handleChangeWeeks = (SelectedScanImpression_Weeks) => {
        setSelectedScanImpression_Weeks(SelectedScanImpression_Weeks);
        setScanImpression_Weeks(SelectedScanImpression_Weeks ? SelectedScanImpression_Weeks.value : "");
    };

    const handleChangeDays = (SelectedScanImpression_Days) => {
        setSelectedScanImpression_Days(SelectedScanImpression_Days);
        setScanImpression_Days(SelectedScanImpression_Days ? SelectedScanImpression_Days.value : "");
    };

    const handleChangeService = (SelectedService) => {
        setSelectedService(SelectedService);
        setService(SelectedService ? SelectedService.value : "");
    };

    const handleChangeGender = (selectedGender) => {
        setSelectedGender(selectedGender);
        setGender(selectedGender ? selectedGender.value : '');
    };

    const filteredOptionMaritalStatus = [{ value: "All", label: "All" },
    ...MaritalStatusDrop.map((option) => ({
        value: option.attributedetails_name,
        label: option.attributedetails_name,
    })),
    ];

    const filteredOptionService = [{ value: "All", label: "All" },
    ...ServiceDrop.map((option) => ({
        value: option.ServiceID,
        label: `${option.ServiceID}-${option.ServiceName}`,
    })),
    ];

    const filteredOptionWeeks = [{ value: "All", label: "All" },
    ...ScanImpression_WeeksDrop.map((option) => ({
        value: option.attributedetails_name,
        label: option.attributedetails_name,
    })),
    ];

    const filteredOptionDays = [{ value: "All", label: "All" },
    ...ScanImpression_DaysDrop.map((option) => ({
        value: option.attributedetails_name,
        label: option.attributedetails_name,
    })),
    ];

    const filteredOptionGender = [{ value: "All", label: "All" },
    ...GenderDrop.map((option) => ({
        value: option.attributedetails_name,
        label: option.attributedetails_name,
    })),
    ];

    const handleNavigatesToForm = () => {
        navigate("/AddMothersScan");
    };

    const handleNavigateWithRowData = (selectedRow) => {
        navigate("/AddMothersScan", { state: { mode: "update", selectedRow } });
    };

    const generateSerialNumberByDate = (data, dateField) => {
        let serialMap = {};
        return data.map((row) => {
            const date = row[dateField];
            if (!serialMap[date]) {
                serialMap[date] = 1;
            } else {
                serialMap[date] += 1;
            }
            return {
                ...row,
                No: serialMap[date]
            };
        });
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${config.apiBaseUrl}/GetSearchANC`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    SNo,
                    FromDate,
                    ToDate,
                    FormFSlNo,
                    Name,
                    Address,
                    Age,
                    MaritalStatus,
                    Types_of_Scan: Service,
                    MobileNumber,
                    RCHId,
                    No_Of_Children_Male_Female,
                    ReferredBy,
                    ScanImpression_Weeks,
                    ScanImpression_Days,
                    LMP: LMP,
                    MTPAdvice,
                    ReferredTo,
                    PatientID,
                    Gender: gender,
                    Price: Price ? Number(Price) : 0,
                    monthly_number: monthly_number ? Number(monthly_number) : 0,
                    husbands_age: husbands_age ? Number(husbands_age) : 0,
                    gravida,
                    para,
                    first_child_age: first_child_age ? Number(first_child_age) : 0,
                    reason,
                    scanning_result,
                    remarks,
                    company_code: sessionStorage.getItem("selectedCompanyCode"),
                })
            });
            if (response.ok) {
                let searchData = await response.json();
                searchData = generateSerialNumberByDate(searchData, "DateOfProcedure");
                setRowData(searchData);
                console.log(searchData)
                console.log("data fetched successfully")
            } else if (response.status === 404) {
                console.log("Data not found");
                toast.warning("Data not found");
                setRowData([]);
            } else {
                const errorResponse = await response.json();
                toast.warning(errorResponse.message || "Failed to fetch data");
                setRowData([]);
            }
        } catch (error) {
            console.error("Error fetching search data:", error);
            toast.error("Error fetching search data:", error);
        } finally {
            setLoading(false);
        }
    };

    const onSelectionChanged = () => {
        const selectedNodes = gridApi.getSelectedNodes();
        const selectedData = selectedNodes.map((node) => node.data);
        setSelectedRows(selectedData);
    };

    const onCellValueChanged = (params) => {
        const updatedRowData = [...rowData];
        const rowIndex = updatedRowData.findIndex(
            (row) => row.SNo === params.data.SNo
        );

        if (rowIndex !== -1) {
            updatedRowData[rowIndex][params.colDef.field] = params.newValue;
            setRowData(updatedRowData);

            setEditedData((prevData) => {
                const existingIndex = prevData.findIndex(
                    (item) => item.SNo === params.data.SNo
                );

                if (existingIndex !== -1) {
                    const updatedEdited = [...prevData];
                    updatedEdited[existingIndex] = updatedRowData[rowIndex];
                    return updatedEdited;
                } else {
                    return [...prevData, updatedRowData[rowIndex]];
                }
            });
        }
    };

    const saveEditedData = async () => {
        const selectedRowsData = editedData.filter(row =>
            selectedRows.some(selectedRow =>
                selectedRow.SNo === row.SNo
            )
        );

        if (selectedRowsData.length === 0) {
            toast.warning("Please select and modify at least one row to update its data");
            return;
        }

        showConfirmationToast(
            "Are you sure you want to update the data in the selected rows?",
            async () => {
                setLoading(true);
                try {
                    const modified_by = sessionStorage.getItem('selectedUserCode');
                    const company_code = sessionStorage.getItem("selectedCompanyCode");

                    const response = await fetch(`${config.apiBaseUrl}/ANC_Baby_ScanLoopUpdate`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "modified_by": modified_by,
                            "company_code": company_code,
                        },
                        body: JSON.stringify({ ANC_Baby_ScanData: selectedRowsData }),
                        "modified_by": modified_by,
                        "company_code": company_code,
                    });

                    if (response.status === 200) {
                        toast.success("Data Updated Successfully", {
                            onClose: () => handleSearch(),
                            autoClose: 1000,
                        });
                        return;
                    } else {
                        const errorResponse = await response.json();
                        toast.warning(errorResponse.message || "Failed to Updating data");
                    }
                } catch (error) {
                    console.error("Error Updating data:", error);
                    toast.error("Error Updating Data: " + error.message);
                } finally {
                    setLoading(false);
                }
            },
            () => {
                toast.info("Data updated cancelled.");
            }
        );
    };

    const deleteSelectedRows = async () => {
        const selectedRows = gridApi.getSelectedRows();

        const modified_by = sessionStorage.getItem('selectedUserCode');
        const company_code = sessionStorage.getItem("selectedCompanyCode");

        if (selectedRows.length === 0) {
            toast.warning("Please select atleast One Row to Delete")
            return;
        }

        showConfirmationToast(
            "Are you sure you want to Delete the data in the selected rows?",
            async () => {
                setLoading(true);
                try {
                    const response = await fetch(`${config.apiBaseUrl}/ANC_Baby_ScanLoopDelete`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "modified_by": modified_by,
                            "company_code": company_code,

                        },
                        body: JSON.stringify({ ANC_Baby_ScanData: selectedRows }),
                        "modified_by": modified_by,
                        "company_code": company_code,
                    });

                    if (response.ok) {
                        toast.success("Data Deleted successfully")
                    } else {
                        const errorResponse = await response.json();
                        toast.warning(errorResponse.message || "Failed to delete data");
                    }
                } catch (error) {
                    console.error("Error deleting rows:", error);
                    toast.error('Error Deleting Data: ' + error.message);
                } finally {
                    setLoading(false);
                }
            },
            () => {
                toast.info("Data Delete cancelled.");
            }
        );
    };

    const onGridReady = (params) => {
        setGridApi(params.api);
    };

    const generateReport = () => {
        const selectedRows = gridApi.getSelectedRows();
        if (selectedRows.length === 0) {
            toast.warning("Please select at least one row to generate a report");
            return
        };

        const reportData = selectedRows.map((row) => {
            const safeValue = (val) => (val !== undefined && val !== null ? val : '');

            const serviceIds = row.Types_of_Scan ? row.Types_of_Scan.split(",") : [];

            const serviceName = serviceIds
                .map(id => {
                    const s = ServiceDrop.find(x => x.ServiceID === id.trim());
                    return s ? s.ServiceName : id;
                })
                .join(", ");

            return {
                "S.No": safeValue(row.SNo),
                "Date Of Procedure": safeValue(row.DateOfProcedure),
                "Form F S.No": safeValue(row.FormFSlNo),
                "Patient ID": safeValue(row.PatientID),
                "Name": safeValue(row.Name),
                "Address": safeValue(row.Address),
                "Age": safeValue(row.Age),
                "Types Of Scan": safeValue(serviceName),
                "Price": safeValue(row.Price),
                "Marital Status": safeValue(row.MaritalStatus),
                "Mobile Number": safeValue(row.MobileNumber),
                "RCH Id": safeValue(row.RCHId),
                "No Of Children Male / Female": safeValue(row.No_Of_Children_Male_Female),
                "Referred Doctor": safeValue(row.ReferredBy),
                "Referred To Sister": safeValue(row.ReferredTo),
                "Scan Impression Weeks": safeValue(row.ScanImpression_Weeks),
                "Scan Impression Days": safeValue(row.ScanImpression_Days),
                "LMP": safeValue(row.LMP),
                "MTP Advice": safeValue(row.MTPAdvice),
                "Gender": safeValue(row.Gender),
            };
        });

        const reportWindow = window.open("", "_blank");
        reportWindow.document.write("<html><head><title>ANC Mothers Scan</title>");
        reportWindow.document.write("<style>");
        reportWindow.document.write(`
            body {
                font-family: Arial, sans-serif;
                margin: 20px;
            }
            h1 {
                color: maroon;
                text-align: center;
                font-size: 24px;
                margin-bottom: 30px;
                text-decoration: underline;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }
            th, td {
                padding: 10px;
                text-align: left;
                border: 1px solid #ddd;
                vertical-align: top;
            }
            th {
                background-color: maroon;
                color: white;
                font-weight: bold;
            }
            td {
                background-color: #fdd9b5;
            }
            tr:nth-child(even) td {
                background-color: #fff0e1;
            }
            .report-button {
                display: block;
                width: 150px;
                margin: 20px auto;
                padding: 10px;
                background-color: maroon;
                color: white;
                border: none;
                cursor: pointer;
                font-size: 16px;
                text-align: center;
                border-radius: 5px;
            }
            .report-button:hover {
                background-color: darkred;
            }
            @media print {
                .report-button {
                    display: none;
                }
                body {
                    margin: 0;
                    padding: 0;
                }
            }
          `);
        reportWindow.document.write("</style></head><body>");
        reportWindow.document.write("<h1><u>ANC Mothers Scan</u></h1>");

        reportWindow.document.write("<table><thead><tr>");
        Object.keys(reportData[0]).forEach((key) => {
            reportWindow.document.write(`<th>${key}</th>`);
        });
        reportWindow.document.write("</tr></thead><tbody>");

        reportData.forEach((row) => {
            reportWindow.document.write("<tr>");
            Object.values(row).forEach((value) => {
                reportWindow.document.write(`<td>${value}</td>`);
            });
            reportWindow.document.write("</tr>");
        });

        reportWindow.document.write("</tbody></table>");

        reportWindow.document.write(
            '<button class="report-button" title="Print" onclick="window.print()">Print</button>'
        );
        reportWindow.document.write("</body></html>");
        reportWindow.document.close();
    };

    const parseChildrenCounts = (value) => {
        if (!value) return { male: 0, female: 0, total: 0 };
        const str = value.toString();
        const mMatch = str.match(/m\s*-\s*(\d+)/i);
        const fMatch = str.match(/f\s*-\s*(\d+)/i);
        const male = mMatch ? parseInt(mMatch[1], 10) : 0;
        const female = fMatch ? parseInt(fMatch[1], 10) : 0;
        return { male, female, total: male + female };
    };

    const transformRowData = (data) => {
        if (!Array.isArray(data)) return [];

        return data.map((row) => {
            const serviceIds = row.Types_of_Scan ? row.Types_of_Scan.split(",") : [];

            const serviceName = serviceIds
                .map((id) => {
                    const s = ServiceDrop.find((x) => x.ServiceID === id.trim());
                    return s ? s.ServiceName : id;
                })
                .join(", ");

            const { male, female, total } = parseChildrenCounts(row.No_Of_Children_Male_Female);
            const nameAndAddress = [row.Name, row.Address]
                .map((v) => (v ? v.toString().trim() : ""))
                .filter(Boolean)
                .join(" - ");
            const weekOfPregnancy = `${row.ScanImpression_Weeks || ""} ${row.ScanImpression_Days || ""}`.trim();

            return [
                row.FormFSlNo?.toString() || "",                                      // 0: Yearly Num (FormFSlNo)
                row.monthly_number ? Number(row.monthly_number) : "",                 // 1: Monthly Number
                nameAndAddress,                                                       // 2: Name - Address
                row.Age ? Number(row.Age) : "",                                       // 3: AGE - Female
                row.husbands_age ? Number(row.husbands_age) : "",                     // 4: AGE - Male
                row.DateOfProcedure || "",                                            // 5: Date of Scanning
                row.gravida || "",                                                    // 6: Gravida
                row.para || "",                                                       // 7: Para
                male,                                                                 // 8: Living Children - M
                female,                                                               // 9: Living Children - F
                total,                                                                // 10: Living Children - TOTAL
                row.first_child_age ? Number(row.first_child_age) : "",               // 11: Age at 1st Child (Number)
                weekOfPregnancy,                                                      // 12: Week of Pregnancy
                row.FirstVisitDate || row.DateOfProcedure || "",                      // 13: 1st visit
                row.SecondVisitDate || "",                                            // 14: 2nd visit
                row.ReferredBy || "",                                                 // 15: Referred by whom
                row.FormFSlNo?.toString() || "",                                      // 16: F. no (FormFSlNo)
                row.MaritalStatus || "",                                              // 17: M/S
                row.reason || "",                                                     // 18: Reason
                row.scanning_result || "",                                            // 19: RESULT OF THE SCANNING
                row.remarks || "",                                                    // 20: Remarks
                "",                                                                   // 21: Signature (column only)
                row.ReferredTo || "",                                                 // 22: Referred by Sister
                row.Price ? Number(row.Price) : "",                                   // 23: Price List
                serviceName || "",                                                    // 24: Types Of Scan
            ];
        });
    };

    const handleExportToExcel = () => {
        if (!Array.isArray(rowData) || rowData.length === 0) {
            toast.warning("There is no data to export.");
            return;
        }

        try {
            // 2-row grouped table header (25 columns: A to Y)
            const tableHeaderRows = [
                [
                    "S. NO:", "", "NAME AND FULL ADDRESS OF PATIENT", "AGE", "", "Date of Scanning",
                    "Gravida", "Para", "Number of living children", "", "", "Age at First Child",
                    "Week of Pregnancy", "Date of visit to the scan centre", "", "Referred by whom",
                    "F. no", "M/S", "Reason", "RESULT OF THE SCANNING", "Remarks", "Signature",
                    "Referred by Sister", "Price List", "Types Of Scan",
                ],
                [
                    "Yearly Num", "Monthly Number", "", "Female", "Male", "",
                    "", "", "M", "F", "TOTAL", "",
                    "", "1st visit", "2nd visit", "",
                    "", "", "", "", "", "",
                    "", "", "",
                ],
            ];

            const transformedData = transformRowData(rowData);

            const finalData = [
                ...tableHeaderRows,
                ...transformedData,
            ];

            const ws = XLSX.utils.aoa_to_sheet(finalData);

            const colCount = 25;

            ws["!merges"] = [
                { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },   // S. NO:
                { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },   // NAME AND FULL ADDRESS OF PATIENT
                { s: { r: 0, c: 3 }, e: { r: 0, c: 4 } },   // AGE
                { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } },   // Date of Scanning
                { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },   // Gravida
                { s: { r: 0, c: 7 }, e: { r: 1, c: 7 } },   // Para
                { s: { r: 0, c: 8 }, e: { r: 0, c: 10 } },  // Number of living children
                { s: { r: 0, c: 11 }, e: { r: 1, c: 11 } }, // Age at First Child
                { s: { r: 0, c: 12 }, e: { r: 1, c: 12 } }, // Week of Pregnancy
                { s: { r: 0, c: 13 }, e: { r: 0, c: 14 } }, // Date of visit to the scan centre
                { s: { r: 0, c: 15 }, e: { r: 1, c: 15 } }, // Referred by whom
                { s: { r: 0, c: 16 }, e: { r: 1, c: 16 } }, // F. no
                { s: { r: 0, c: 17 }, e: { r: 1, c: 17 } }, // M/S
                { s: { r: 0, c: 18 }, e: { r: 1, c: 18 } }, // Reason
                { s: { r: 0, c: 19 }, e: { r: 1, c: 19 } }, // RESULT OF THE SCANNING
                { s: { r: 0, c: 20 }, e: { r: 1, c: 20 } }, // Remarks
                { s: { r: 0, c: 21 }, e: { r: 1, c: 21 } }, // Signature
                { s: { r: 0, c: 22 }, e: { r: 1, c: 22 } }, // Referred by Sister
                { s: { r: 0, c: 23 }, e: { r: 1, c: 23 } }, // Price List
                { s: { r: 0, c: 24 }, e: { r: 1, c: 24 } }, // Types Of Scan
            ];

            ws["!cols"] = [
                { wch: 11 }, // Yearly Num
                { wch: 14 }, // Monthly Number
                { wch: 32 }, // NAME AND FULL ADDRESS OF PATIENT
                { wch: 9 },  // Female Age
                { wch: 9 },  // Male Age
                { wch: 15 }, // Date of Scanning
                { wch: 10 }, // Gravida
                { wch: 8 },  // Para
                { wch: 6 },  // M
                { wch: 6 },  // F
                { wch: 8 },  // TOTAL
                { wch: 16 }, // Age at First Child
                { wch: 18 }, // Week of Pregnancy
                { wch: 14 }, // 1st visit
                { wch: 14 }, // 2nd visit
                { wch: 22 }, // Referred by whom
                { wch: 10 }, // F. no
                { wch: 12 }, // M/S
                { wch: 18 }, // Reason
                { wch: 22 }, // RESULT OF THE SCANNING
                { wch: 18 }, // Remarks
                { wch: 14 }, // Signature
                { wch: 18 }, // Referred by Sister
                { wch: 12 }, // Price List
                { wch: 22 }, // Types Of Scan
            ];

            ws["!rows"] = [
                { hpt: 28 },
                { hpt: 24 },
            ];

            const borderAllThin = {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } },
            };

            const startDataRow = tableHeaderRows.length; // 2
            const lastDataRow = startDataRow + transformedData.length - 1;

            // Bold + center + wrap + border for both header rows
            for (let r = 0; r < startDataRow; r++) {
                for (let c = 0; c < colCount; c++) {
                    const addr = XLSX.utils.encode_cell({ r, c });
                    if (!ws[addr]) ws[addr] = { t: "s", v: "" };
                    ws[addr].s = {
                        font: { bold: true },
                        alignment: { horizontal: "center", vertical: "center", wrapText: true },
                        border: borderAllThin,
                    };
                }
            }

            // Borders + alignment for all data cells
            for (let r = startDataRow; r <= lastDataRow; r++) {
                for (let c = 0; c < colCount; c++) {
                    const addr = XLSX.utils.encode_cell({ r, c });
                    if (!ws[addr]) ws[addr] = { t: "s", v: "" };
                    ws[addr].s = {
                        ...(ws[addr].s || {}),
                        alignment: {
                            horizontal: c === 2 || c === 15 || c === 18 || c === 19 || c === 20 ? "left" : "center",
                            vertical: "center",
                            wrapText: true,
                        },
                        border: borderAllThin,
                    };
                }
            }

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "ANC Mothers Scan");
            XLSX.writeFile(wb, "ANC_Mothers_Scan.xlsx");
        } catch (err) {
            console.error("Excel Export Error:", err);
            toast.error("Failed to export Excel");
        }
    };

    const handleOnlyNumbersKeyDown = (e) => {
        const allowedKeys = [
            "Backspace", "Delete", "Tab", "Escape", "Enter",
            "ArrowLeft", "ArrowRight", "Home", "End"
        ];
        if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
            return;
        }
        if (!/^\d$/.test(e.key)) {
            e.preventDefault();
        }
    };

    return (
        <div className="container-fluid Topnav-screen">
            {loading && <LoadingScreen />}
            <ToastContainer position="top-right" className="toast-design" theme="colored" />
            <div className="d-flex p-3 bg-body-tertiary rounded-2 justify-content-between align-items-center mb-2 shadow-sm">
                <h2 className="mb-0 purbut fs-3">ANC Mothers Scan</h2>
                <div className="d-sm-flex purbut">
                    {["add", "all permission"].some((permission) => MothersScanPermission.includes(permission)) && (
                        <addbutton className="purbut" title="Add ANC Mothers Scan" onClick={handleNavigatesToForm}>
                            <i class="fa-solid fa-user-plus"></i>
                        </addbutton>
                    )}
                    {["delete", "all permission"].some((permission) => MothersScanPermission.includes(permission)) && (
                        <delbutton className="purbut" title="Delete ANC Mothers Scan" onClick={deleteSelectedRows}>
                            <i class="fa-solid fa-user-minus"></i>
                        </delbutton>
                    )}
                    {["update", "all permission"].some((permission) => MothersScanPermission.includes(permission)) && (
                        <savebutton className="purbut" title="Update ANC Mothers Scan" onClick={saveEditedData}>
                            <i className="bi bi-floppy-fill"></i>
                        </savebutton>
                    )}
                    <savebutton className="purbut" title="Generate Excel" onClick={handleExportToExcel}>
                        <i className="bi bi-file-earmark-excel-fill"></i>
                    </savebutton>
                    {["view", "all permission"].some((permission) => MothersScanPermission.includes(permission)) && (
                        <printbutton className="purbut" title="Generate Report" onClick={generateReport}>
                            <i className="bi bi-printer-fill"></i>
                        </printbutton>
                    )}
                </div>
                <div class="mobileview">
                    <div class="d-flex justify-content-between">
                        <div className="d-flex justify-content-start">
                            <h1 align="left" className="h1">
                                ANC Mothers Scan
                            </h1>
                        </div>
                        <div class="dropdown mt-1" >
                            <button
                                class="btn btn-primary dropdown-toggle p-1"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <i class="fa-solid fa-list"></i>
                            </button>
                            <ul class="dropdown-menu menu">
                                <li class="iconbutton d-flex justify-content-center text-dark">
                                    {['add', 'all permission'].some(permission => MothersScanPermission.includes(permission)) && (
                                        <icon class="icon" onClick={handleNavigatesToForm}>
                                            <i class="fa-solid fa-user-plus"></i>
                                        </icon>
                                    )}
                                </li>
                                <li class="iconbutton  d-flex justify-content-center text-danger">
                                    {['delete', 'all permission'].some(permission => MothersScanPermission.includes(permission)) && (
                                        <icon class="icon" onClick={deleteSelectedRows}>
                                            <i class="fa-solid fa-user-minus"></i>
                                        </icon>
                                    )}
                                </li>
                                <li class="iconbutton  d-flex justify-content-center text-success">
                                    {['update', 'all permission'].some(permission => MothersScanPermission.includes(permission)) && (
                                        <icon class="icon" onClick={saveEditedData}>
                                            <i className="bi bi-floppy-fill"></i>
                                        </icon>
                                    )}
                                </li>
                                <li class="iconbutton  d-flex justify-content-center text-success">
                                    <icon class="icon" onClick={handleExportToExcel}>
                                        <i className="bi bi-file-earmark-excel-fill"></i>
                                    </icon>
                                </li>
                                <li class="iconbutton  d-flex justify-content-center">
                                    {['all permission', 'view'].some(permission => MothersScanPermission.includes(permission)) && (
                                        <icon class="icon" onClick={generateReport}>
                                            <i class="fa-solid fa-print"></i>
                                        </icon>
                                    )}
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            <div className="card p-3 mb-2 bg-body-tertiary shadow-sm">
                <div className="row g-3">
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">S.No </label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter S.No"
                            value={SNo}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setSNo(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Date Of Procedure From Date</label>
                        <input
                            className="form-control"
                            type="date"
                            value={FromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Date Of Procedure To Date</label>
                        <input
                            className="form-control"
                            type="date"
                            value={ToDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Patient ID</label>
                        <div className="position-relative">
                            <input
                                className="form-control"
                                type="text"
                                placeholder="Enter Patient ID"
                                value={PatientID}
                                onChange={(e) => setPatientID(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>Name</label>
                        <div className="position-relative">
                            <input
                                id="name"
                                className="form-control"
                                type="text"
                                placeholder="Enter Name"
                                value={Name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Age </label>
                        <input
                            id="age"
                            className="form-control"
                            type="text"
                            placeholder="Enter Age"
                            value={Age}
                            maxLength={3}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setAge(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start `}>Address</label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter Address"
                            value={Address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>LMP </label>
                        <input
                            className="form-control"
                            type="date"
                            value={LMP}
                            onChange={(e) => setLMP(e.target.value)}
                            placeholder="Enter LMP "
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Mobile Number</label>
                        <input
                            id="mobile_number"
                            className="form-control"
                            type="text"
                            placeholder="Enter Mobile Number"
                            value={MobileNumber}
                            maxLength={10}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setMobileNumber(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">RCH Id </label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter RCH Id "
                            value={RCHId}
                            onChange={(e) => setRCHId(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">No Of Children Male / Female</label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter No Of Children Male / Female"
                            value={No_Of_Children_Male_Female}
                            onChange={(e) => setNo_Of_Children_Male_Female(e.target.value)}
                        />
                    </div>
                    {/* <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">
                            Referred Doctor
                        </label>
                        <input
                            className="form-control"
                            list="doctorList"
                            type="text"
                            placeholder="Enter or Select Referred Doctor"
                            value={ReferredBy}
                            onChange={(e) => setReferredBy(e.target.value)}
                        />
                        <datalist id="doctorList">
                            <option value="Kumar" />
                            <option value="Pavun" />
                            <option value="John" />
                            <option value="Meena" />
                        </datalist>
                    </div> */}
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">
                            Referred Doctor
                        </label>
                        <CreatableSelect
                            className=""
                            isClearable
                            options={doctorOptions}
                            placeholder="Enter Referred By Doctor"
                            value={
                                doctorOptions.find((opt) => opt.value === ReferredBy) ||
                                (ReferredBy ? { value: ReferredBy, label: ReferredBy } : null)
                            }
                            onChange={(newValue) => {
                                if (newValue) {
                                    setReferredBy(newValue.value);
                                } else {
                                    setReferredBy(null);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>Scan Impression Weeks</label>
                        <Select
                            value={SelectedScanImpression_Weeks}
                            onChange={handleChangeWeeks}
                            options={filteredOptionWeeks}
                            placeholder="Enter Scan Impression Weeks"
                            styles={{menu: (provided) => ({ ...provided, zIndex: 9999 })}}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>Scan Impression Days</label>
                        <Select
                            value={SelectedScanImpression_Days}
                            onChange={handleChangeDays}
                            options={filteredOptionDays}
                            placeholder="Enter Scan Impression Days"
                            styles={{menu: (provided) => ({ ...provided, zIndex: 9999 })}}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Referred To Sister</label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter Referred To Sister"
                            value={ReferredTo}
                            onChange={(e) => setReferredTo(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>Form F S.No</label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter Form F S.No "
                            value={FormFSlNo}
                            onChange={(e) => setFormFSlNo(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start `}>Marital Status</label>
                        <Select
                            placeholder="Select Marital Status"
                            value={SelectedMaritalStatus}
                            className=""
                            onChange={handleChangeMaritalStatus}
                            options={filteredOptionMaritalStatus}
                            styles={{menu: (provided) => ({ ...provided, zIndex: 9999 })}}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">MTP Advice </label>
                        <input
                            className="form-control"
                            type="text"
                            value={MTPAdvice}
                            onChange={(e) => setMTPAdvice(e.target.value)}
                            placeholder="Enter MTP Advice "
                        />
                    </div>
                    <div className="col-md-3">
                        <label className={`form-label fw-semibold d-flex justify-content-start`}>Types Of Scan</label>
                        <Select
                            value={SelectedService}
                            onChange={handleChangeService}
                            options={filteredOptionService}
                            placeholder="Enter Type Of Scans"
                            styles={{menu: (provided) => ({ ...provided, zIndex: 9999 })}}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Price</label>
                        <input
                            className="form-control"
                            type="text"
                            placeholder="Enter Price"
                            value={Price}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setPrice(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3 form-group mb-2">
                        <label className="form-label fw-semibold d-flex justify-content-start">
                            Gender
                        </label>
                        <div title="Select the Gender">
                            <Select
                                id="gender"
                                value={selectedGender}
                                onChange={handleChangeGender}
                                options={filteredOptionGender}
                                placeholder=""
                                maxLength={50}
                                styles={{menu: (provided) => ({ ...provided, zIndex: 9999 })}}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Monthly Number</label>
                        <input
                            id="monthly_number"
                            className="form-control"
                            type="text"
                            inputMode="numeric"
                            maxLength={9}
                            placeholder="Enter Monthly Number"
                            value={monthly_number}
                            onKeyDown={handleOnlyNumbersKeyDown}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setMonthly_number(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Husband's Age</label>
                        <input
                            id="husbands_age"
                            className="form-control"
                            type="text"
                            inputMode="numeric"
                            maxLength={3}
                            placeholder="Enter Husband's Age"
                            value={husbands_age}
                            onKeyDown={handleOnlyNumbersKeyDown}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setHusbands_age(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Gravida</label>
                        <input
                            id="gravida"
                            className="form-control"
                            type="text"
                            placeholder="Enter Gravida"
                            value={gravida}
                            maxLength={20}
                            onChange={(e) => setGravida(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Para</label>
                        <input
                            id="para"
                            className="form-control"
                            type="text"
                            placeholder="Enter Para"
                            value={para}
                            maxLength={20}
                            onChange={(e) => setPara(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Age at First Child</label>
                        <input
                            id="first_child_age"
                            className="form-control"
                            type="text"
                            inputMode="numeric"
                            maxLength={3}
                            placeholder="Enter Age at First Child"
                            value={first_child_age}
                            onKeyDown={handleOnlyNumbersKeyDown}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setFirst_child_age(value);
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Reason</label>
                        <input
                            id="reason"
                            className="form-control"
                            type="text"
                            placeholder="Enter Reason"
                            value={reason}
                            maxLength={255}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Scanning Result</label>
                        <input
                            id="scanning_result"
                            className="form-control"
                            type="text"
                            placeholder="Enter Scanning Result"
                            value={scanning_result}
                            maxLength={255}
                            onChange={(e) => setScanning_result(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold d-flex justify-content-start">Remarks</label>
                        <input
                            id="remarks"
                            className="form-control"
                            type="text"
                            placeholder="Enter Remarks"
                            value={remarks}
                            maxLength={255}
                            onChange={(e) => setRemarks(e.target.value)}
                        />
                    </div>
                    <div className="d-flex justify-content-end align-items-end gap-2 ">
                        <button className="btn btn-primary" title="Search" onClick={handleSearch}><i className="bi bi-search" /></button>
                        <button className="btn btn-secondary" title="Reload" onClick={() => window.location.reload()}><i className="bi bi-arrow-clockwise" /></button>
                    </div>
                </div>
            </div>

            <div className="card p-2 shadow-sm bg-body-tertiary">
                <div className="ag-theme-alpine" style={{ height: 450, width: "100%" }}>
                    <AgGridReact
                        columnDefs={columnDefs}
                        rowData={rowData}
                        onGridReady={onGridReady}
                        pagination={true}
                        rowSelection="multiple"
                        paginationAutoPageSize={true}
                        onSelectionChanged={onSelectionChanged}
                        onCellValueChanged={onCellValueChanged}
                    />
                </div>
            </div>
        </div>
    );
};

export default ANC_Mothers_ScanScreen;