@REM ----------------------------------------------------------------------------
@REM Maven Startup Script for Bloom Filter Backend
@REM ----------------------------------------------------------------------------

@IF "%DEBUG%" == "" @ECHO OFF
@SETLOCAL

@SET "MAVEN_CMD=C:\Users\Sankey\.m2\wrapper\dists\apache-maven-3.9.6-bin\439sdfsg2nbdob9ciift5h5nse\apache-maven-3.9.6\bin\mvn.cmd"

@IF EXIST "%MAVEN_CMD%" (
    "%MAVEN_CMD%" %*
) ELSE (
    mvn %*
)
