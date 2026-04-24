CREATE DATABASE IoT_DB;
GO

USE IoT_DB;

CREATE TABLE SensorData (
    id INT IDENTITY(1,1) PRIMARY KEY,
    temperature FLOAT,
    humidity FLOAT,
    created_at DATETIME DEFAULT GETDATE()
);