@echo off
setlocal

rem PMS Maven Wrapper Script for Windows
if not "%JAVA_HOME%"=="" goto checkMaven
if exist "C:\Program Files\Java\jdk-25" set JAVA_HOME=C:\Program Files\Java\jdk-25
if exist "C:\Program Files\Java\jdk-21" set JAVA_HOME=C:\Program Files\Java\jdk-21

:checkMaven
set MAVEN_CMD=mvn
if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\plugins\maven\lib\maven3\bin\mvn.cmd" (
    set MAVEN_CMD="C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\plugins\maven\lib\maven3\bin\mvn.cmd"
)

%MAVEN_CMD% %*
