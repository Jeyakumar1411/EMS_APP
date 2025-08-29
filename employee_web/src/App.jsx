import { useState, useEffect, useMemo } from 'react';
import './App.css';
import { useTable, useGlobalFilter, useSortBy, usePagination } from 'react-table';
import * as React from 'react';
import axios from 'axios';

function App() {
  
  const [emps, setEmps] = useState([]);
  const [showCancel, setShowCancel] = useState(false);
  const [empData, setEmpData] = useState({ name: '', department: '', role: '' });

  const columns = useMemo(() => [
    { Header: "EmpId", accessor: "id" },
    { Header: "Name", accessor: "name" },
    { Header: "Department", accessor: "department" },
    { Header: "Role", accessor: "role" },
    {
      Header: "Edit", id: "edit", accessor: "edit",
      Cell: props => (
        <button className="btn btn-primary" onClick={() => populateEmpData(props.cell.row.original)}>Edit</button>
      )
    },
    {
      Header: "Delete", id: "delete", accessor: "delete",
      Cell: props => (
        <button className="btn btn-danger" onClick={() => handleDelete(props.cell.row.original)}>Delete</button>
      )
    }
  ], []);

  const data = useMemo(() => emps, [emps]);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    page,
    prepareRow,
    setGlobalFilter,
    state: { globalFilter, pageIndex },
    pageCount,
    previousPage,
    nextPage,
    canNextPage,
    canPreviousPage,
    gotoPage
  } = useTable(
    {
      columns,
      data,
      initialState: { pageSize: 5, pageIndex: 0 }
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  const setChangeValue = (e) => {
    setEmpData({ ...empData, [e.target.name]: e.target.value });
  };

  const populateEmpData = (emp) => {
    setEmpData(emp);
    setShowCancel(true);
  };

  const getEmployees = () => {
    axios.get("http://127.0.0.1:8000/api/employees/")
      .then((res) => {
        setEmps(res.data);
      });
  };

  const addEditEmp = async (e) => {
    e.preventDefault();
    if (empData.id) {
      await axios.put(`http://127.0.0.1:8000/api/employees/${empData.id}/`, empData)
        .then((res) => console.log(res.data));
    } else {
      await axios.post("http://127.0.0.1:8000/api/employees/", empData)
        .then((res) => console.log(res.data));
    }
    clearAll();
  };

  const handleDelete = async (emp) => {
    const isConfirmed = window.confirm("Are you sure you want to Delete?");
    if (isConfirmed) {
      await axios.delete(`http://127.0.0.1:8000/api/employees/${emp.id}/`)
        .then(() => {
          getEmployees();
        });
    }
  };

  const clearAll = () => {
    setEmpData({ name: '', department: '', role: '' });
    setShowCancel(false);
    getEmployees();
  };

  const handleCancel = () => {
    setEmpData({ name: '', department: '', role: '' });
    setShowCancel(false);
  };

  useEffect(() => {
    getEmployees();
  }, []);

  return (
    <>
      {/* Header */}
      <nav className="navbar bg-dark border-bottom border-body" data-bs-theme="dark">
        <div className="container-fluid">
          <a className="navbar-brand">Employee Management</a>
          <form className="d-flex" role="search">
            <button type="button" className="btn btn-outline-secondary">Logout</button>
          </form>
        </div>
      </nav>

      {/* Form */}
      
      <div className="main-content">
        {/* Form */}
        <form action="">
          <div className="row g-2 p-3">
            <div className="col-md">
              <div className="form-floating">
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-control"
                  value={empData.name}
                  onChange={setChangeValue}
                  placeholder="Name"
                  required
                />
                <label htmlFor="name">Name</label>
              </div>
            </div>

            <div className="col-md">
              <div className="form-floating">
                <input
                  type="text"
                  name="department"
                  className="form-control"
                  value={empData.department}
                  onChange={setChangeValue}
                  id="department"
                  placeholder="Department"
                  required
                />
                <label htmlFor="department">Department</label>
              </div>
            </div>

            <div className="col-md">
              <div className="form-floating">
                <input
                  type="text"
                  name="role"
                  className="form-control"
                  value={empData.role}
                  onChange={setChangeValue}
                  id="role"
                  placeholder="Role"
                  required
                />
                <label htmlFor="role">Role</label>
              </div>
            </div>

            <div className="col-md d-flex align-items-center">
              <button
                type="button"
                className="btn btn-outline-success m-2"
                onClick={addEditEmp}
              >
                {empData.id ? "Update" : "Add"}
              </button>
              <button
                type="button"
                className="btn btn-outline-danger m-2"
                disabled={!showCancel}
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>

      {/* Search bar */}
      <nav className="navbar bg-body-tertiary p-3">
          <div className="container-fluid">
            <form className="d-flex w-100" role="search" onSubmit={(e) => e.preventDefault()}>
              <input
                className="form-control me-2"
                value={globalFilter || ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                type="search"
                placeholder="Search here"
                aria-label="Search"
              />
              <button className="btn btn-outline-success" type="submit">Search</button>
            </form>
          </div>
        </nav>

      {/* Employee Table */}
      <div className="p-3">
          <table className="table table-striped" {...getTableProps()}>
            <thead className="table-dark">
              {headerGroups.map(hdg => (
                <tr {...hdg.getHeaderGroupProps()} key={hdg.id}>
                  {hdg.headers.map(col => (
                    <th {...col.getHeaderProps(col.getSortByToggleProps())} key={col.id}>
                      {col.render('Header')}
                      <span>
                        {col.isSorted ? (col.isSortedDesc ? ' 🔽' : ' 🔼') : ''}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody {...getTableBodyProps()}>
              {page.map(row => {
                prepareRow(row);
                return (
                  <tr {...row.getRowProps()} key={row.id}>
                    {row.cells.map(cell => (
                      <td {...cell.getCellProps()} key={cell.column.id}>
                        {cell.render('Cell')}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>

        {/* Pagination Controls */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <div>
              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => gotoPage(0)} disabled={!canPreviousPage}>
                First
              </button>
              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => previousPage()} disabled={!canPreviousPage}>
                Prev
              </button>
              <span className='m-2'>
                Page <strong>{pageIndex + 1}</strong> of <strong>{pageCount}</strong>
              </span>
              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => nextPage()} disabled={!canNextPage}>
                Next
              </button>
              <button className="btn btn-sm btn-outline-primary" onClick={() => gotoPage(pageCount - 1)} disabled={!canNextPage}>
                Last
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-light text-center py-3 mt-auto">
        <div className="container">
          <small>&copy; {new Date().getFullYear()} Employee Management System. All rights reserved.</small>
        </div>
      </footer>
    </>
  );
}

export default App;