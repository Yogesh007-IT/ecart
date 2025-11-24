import {useState} from 'react';
import {Button} from '../components/button.jsx';
import {Input} from '../components/input.jsx';
import {Label} from '../components/label.jsx';
import {Card, CardContent, CardHeader, CardTitle} from '../components/card.jsx';
import {Badge} from '../components/badge.jsx';
import {Alert, AlertDescription} from '../components/alert.jsx';
import {AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Loader2} from 'lucide-react';
import {useMutation} from '@tanstack/react-query';
import {apiRequest} from '../lib/queryClient.js';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import {useApiMutation} from '../hooks/useApiMutation.jsx';

const STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to iBMS',
        description: 'Integrated Business Management System',
    },
    {
        id: 'basic',
        title: 'Basic Information',
        description: 'Configure platform settings',
    },
    {
        id: 'admin',
        title: 'Administrator Account',
        description: 'Create admin user account',
    },
    {
        id: 'database',
        title: 'Database Configuration',
        description: 'Setup database connection',
    },
    {
        id: 'complete',
        title: 'Installation Complete',
        description: 'Ready to use iBMS',
    },
];

export default function Installer() {
    const [currentStep, setCurrentStep] = useState(0);
    const [stepData, setStepData] = useState({
        basic: {
            appName: 'E_Commerce',
            companyName: 'E_Commerce',
            timezone: 'Asia/Kolkata',
        },
        admin: {
            username: 'admin',
            email: 'admin@example.com',
            password: 'admin',
            confirmPassword: 'admin',
            // password: "admin123",
            // confirmPassword: "admin123",
        },
        database: {
            host: 'localhost',
            port: '5432',
            // db: 'crmDB',
            db: 'sun_engineers',
            user: 'postgres',
            password: 'risva',
            // user: 'postgres',
            // password: 'postgres',
        },
    });
    const [validationStatus, setValidationStatus] = useState({});
    const [customerValidated, setCustomerValidated] = useState(false);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [installationId, setInstallationId] = useState(null);

    const validateCustomerMutation = useApiMutation({
        url: 'https://lmgr.risva.app/api/admin/customers/validate',
        method: 'post',
        successMsg: 'Customer validated successfully!',
        onSuccessExtra: (data) => {
            setCustomerValidated(data.valid);
            setAvailableProducts(data.available_products || []);
        },
        onErrorExtra: () => {
            setCustomerValidated(false);
            setAvailableProducts([]);
        },
    });

    const validateLicenseMutation = useMutation({
        mutationFn: async (data) => {
            const response = await fetch(
                'https://lmgr.risva.app/api/admin/license/validate',
                {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        customer_id: data.customerId,
                        customer_email: data.customerEmail,
                        license_key: data.licenseKey,
                    }),
                },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error || 'License validation failed');
            return result;
        },
        onSuccess: (data) => {
            if (data.valid) {
                setStepData((prev) => ({
                    ...prev,
                    license: {
                        ...prev.license,
                        productId: data.license.product_id,
                    },
                }));
                setValidationStatus((prev) => ({...prev, license: true}));

                toast.success('License validated successfully!');
            }
        },
        onError: (error) => {
            setValidationStatus((prev) => ({...prev, license: false}));
            toast.error('License validation failed : ' + error.message);
        },
    });

    const testDatabaseConnectionMutation = useApiMutation({
        url: '/testDatabaseDetails',
        method: 'post',
        successMsg: 'Database connection successful!',
        onSuccessExtra: (data) => {
            setValidationStatus((prev) => ({...prev, database: true}));
        },
        onError: (error) => {
            setValidationStatus((prev) => ({...prev, database: false}));
            toast.error('Database connection failed : ' + error.message);
        },
    });

    async function testDatabaseConnection(data) {
        // setLoading(true);

        try {
            const res = await api.post('/testDatabaseDetails', {
                host: data.host,
                port: data.port,
                db: data.db,
                user: data.user,
                password: data.password,
            });

            if (res.data.success) {
                setValidationStatus((prev) => ({...prev, database: true}));
                toast.success('Database connection successful!');
            } else {
                setValidationStatus((prev) => ({...prev, database: false}));
                toast.error(
                    `Database connection failed: ${res.data.error || 'Unknown error'}`,
                );
            }
        } catch (error) {
            setValidationStatus((prev) => ({...prev, database: false}));
            toast.error(`Database error: ${error.message}`);
        } finally {
            // setLoading(false);
        }
    }

    async function completeInstallation(dbData, appData, liceneData, adminData) {
        // setLoading(true);

        try {
            const res = await api.post('/install', {
                host: dbData.host,
                port: dbData.port,
                database: dbData.db,
                user: dbData.user,
                password: dbData.password,
                app: {
                    name: appData.appName,
                    customer_email: 'test@gmail.com',
                    customer_id: '1',
                    customer_license: '123456789',
                    company_name: appData.companyName, // new
                    timezone: appData.timezone,
                },
                admin: {
                    username: adminData.username,
                    email: adminData.email,
                    password: adminData.password,
                },
            });

            if (res.data.success) {
                setValidationStatus((prev) => ({...prev, database: true}));
                toast.success('Installation completed successfully!');

                setTimeout(() => {
                    window.location.href = '/';
                }, 3000);
            } else {
                setValidationStatus((prev) => ({...prev, database: false}));
                toast.error(
                    `Installation failed: ${res.data.error || 'Unknown error'}`,
                );
            }
        } catch (error) {
            setValidationStatus((prev) => ({...prev, database: false}));
            toast.error(`Installation error: ${error.message}`);
        } finally {
            // setLoading(false);
        }
    }

    const completeInstallationMutation = useMutation({
        mutationFn: (data) =>
            apiRequest('/api/installer/complete', {method: 'POST', body: data}),
        onSuccess: (data) => {
            if (data.success) {
                setInstallationId(data.installationId);

                toast.success('Installation completed successfully!');
                // Redirect to dashboard after 3 seconds
                setTimeout(() => {
                    window.location.href = '/';
                }, 3000);
            } else {
                toast.error(`Installation failed`);
            }
        },
        onError: (error) => {
            toast.error(`Installation error`);
        },
    });

    const handleStepDataChange = (step, field, value) => {
        setStepData((prev) => ({
            ...prev,
            [step]: {...prev[step], [field]: value},
        }));
    };

    const validateCurrentStep = () => {
        switch (currentStep) {
            case 0: // Welcome
                return true;
            /* case 1: // License
                return validationStatus.license === true;*/
            case 1: // Basic Info
                return stepData.basic.companyName.trim().length > 0;
            case 2: // Admin Account
                return (
                    stepData.admin.username &&
                    stepData.admin.email &&
                    stepData.admin.password &&
                    stepData.admin.password === stepData.admin.confirmPassword
                );
            case 3: // Database
                return validationStatus.database === true;
            case 4: // Complete
                return true;
            default:
                return false;
        }
    };

    const handleNext = () => {
        if (currentStep === 4 && validateCurrentStep()) {
            // Complete installation
            completeInstallation(
                stepData.database,
                stepData.basic,
                stepData.license,
                stepData.admin,
            );
        }
        if (currentStep < STEPS.length - 1) {
            setCurrentStep((prev) => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 0: // Welcome
                return (
                    <div className="text-center space-y-6">
                        <div className="w-24 h-24 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                            <div className="text-3xl font-bold text-blue-600">iBMS</div>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold mb-2">Welcome to iBMS</h2>
                            <p className="text-gray-600 text-lg">
                                Integrated Business Management System
                            </p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-blue-800">
                                This wizard will guide you through setting up your iBMS platform
                                for healthcare professionals and medical device retailers. We'll
                                configure your license, basic settings, administrator account,
                                and database connection.
                            </p>
                        </div>
                    </div>
                );

            /*case 1: // License
                return (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="customerId">Customer ID</Label>
                      <Input
                        id="customerId"
                        value={stepData.license.customerId}
                        onChange={(e) =>
                          handleStepDataChange("license", "customerId", e.target.value)
                        }
                        placeholder="Enter your customer ID"
                        disabled={customerValidated}
                      />
                    </div>
                    <div>
                      <Label htmlFor="customerEmail">Customer Email</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={stepData.license.customerEmail}
                        onChange={(e) =>
                          handleStepDataChange(
                            "license",
                            "customerEmail",
                            e.target.value,
                          )
                        }
                        placeholder="Enter your registered email"
                        disabled={customerValidated}
                      />
                    </div>

                    {!customerValidated && (
                      <Button
                        onClick={(e) => {
                          e.preventDefault();
                          validateCustomerMutation.mutate({
                            customer_id: stepData.license.customerId,
                            customer_email: stepData.license.customerEmail,
                          });
                        }}
                        disabled={
                          !stepData.license.customerId ||
                          !stepData.license.customerEmail ||
                          validateCustomerMutation.isPending
                        }
                        className="w-full"
                      >
                        {validateCustomerMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Validate Customer
                      </Button>
                    )}

                    {customerValidated && (
                      <>
                        {availableProducts.length > 1 && (
                          <div>
                            <Label htmlFor="productSelect">Select Product</Label>
                            <select
                              id="productSelect"
                              value={stepData.license.productId}
                              onChange={(e) =>
                                handleStepDataChange(
                                  "license",
                                  "productId",
                                  e.target.value,
                                )
                              }
                              className="w-full p-2 border rounded-md"
                            >
                              <option value="">Select a product</option>
                              {availableProducts.map((product) => (
                                <option
                                  key={product.product_id}
                                  value={product.product_id}
                                >
                                  {product.product_name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="licenseKey">License Key</Label>
                          <Input
                            id="licenseKey"
                            value={stepData.license.licenseKey}
                            onChange={(e) =>
                              handleStepDataChange(
                                "license",
                                "licenseKey",
                                e.target.value,
                              )
                            }
                            placeholder="Enter your license key"
                          />
                        </div>

                        {stepData.license.productId && (
                          <div>
                            <Label>Product ID (Auto-fetched)</Label>
                            <Input value={stepData.license.productId} disabled />
                          </div>
                        )}

                        <Button
                          onClick={() =>
                            validateLicenseMutation.mutate(stepData.license)
                          }
                          disabled={
                            !stepData.license.licenseKey ||
                            validateLicenseMutation.isPending
                          }
                          className="w-full"
                        >
                          {validateLicenseMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Validate License Key
                        </Button>
                      </>
                    )}

                    {customerValidated && (
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          Customer validated successfully!
                        </AlertDescription>
                      </Alert>
                    )}

                    {validationStatus.license === true && (
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          License validated successfully!
                        </AlertDescription>
                      </Alert>
                    )}
                    {validationStatus.license === false && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          License validation failed. Please check your credentials.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                );*/

            case 1: // Basic Info
                return (
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="appName">App Name</Label>
                            <Input
                                id="appName"
                                value={stepData.basic.appName}
                                onChange={(e) =>
                                    handleStepDataChange('basic', 'appName', e.target.value)
                                }
                                placeholder="Enter your app name"
                            />
                        </div>
                        <div>
                            <Label htmlFor="companyName">Company Name *</Label>
                            <Input
                                id="companyName"
                                value={stepData.basic.companyName}
                                onChange={(e) =>
                                    handleStepDataChange('basic', 'companyName', e.target.value)
                                }
                                placeholder="Enter your company name"
                            />
                        </div>
                        <div>
                            <Label htmlFor="timezone">Timezone</Label>
                            <select
                                id="timezone"
                                value={stepData.basic.timezone}
                                onChange={(e) =>
                                    handleStepDataChange('basic', 'timezone', e.target.value)
                                }
                                className="w-full p-2 border rounded-md"
                            >
                                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                <option value="America/New_York">America/New_York (EST)</option>
                                <option value="Europe/London">Europe/London (GMT)</option>
                                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                            </select>
                        </div>
                    </div>
                );

            case 2: // Admin Account
                return (
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="username">Username *</Label>
                            <Input
                                id="username"
                                value={stepData.admin.username}
                                onChange={(e) =>
                                    handleStepDataChange('admin', 'username', e.target.value)
                                }
                                placeholder="Enter admin username"
                            />
                        </div>
                        <div>
                            <Label htmlFor="email">Email *</Label>
                            <Input
                                id="email"
                                type="email"
                                value={stepData.admin.email}
                                onChange={(e) =>
                                    handleStepDataChange('admin', 'email', e.target.value)
                                }
                                placeholder="Enter admin email"
                            />
                        </div>
                        <div>
                            <Label htmlFor="password">Password *</Label>
                            <Input
                                id="password"
                                type="password"
                                value={stepData.admin.password}
                                onChange={(e) =>
                                    handleStepDataChange('admin', 'password', e.target.value)
                                }
                                placeholder="Enter admin password"
                            />
                        </div>
                        <div>
                            <Label htmlFor="confirmPassword">Confirm Password *</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={stepData.admin.confirmPassword}
                                onChange={(e) =>
                                    handleStepDataChange(
                                        'admin',
                                        'confirmPassword',
                                        e.target.value,
                                    )
                                }
                                placeholder="Confirm admin password"
                            />
                        </div>
                        {stepData.admin.password &&
                            stepData.admin.confirmPassword &&
                            stepData.admin.password !== stepData.admin.confirmPassword && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4"/>
                                    <AlertDescription>Passwords do not match</AlertDescription>
                                </Alert>
                            )}
                    </div>
                );

            case 3: // Database
                return (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="host">Host</Label>
                                <Input
                                    id="host"
                                    value={stepData.database.host}
                                    onChange={(e) =>
                                        handleStepDataChange('database', 'host', e.target.value)
                                    }
                                />
                            </div>
                            <div>
                                <Label htmlFor="port">Port</Label>
                                <Input
                                    id="port"
                                    value={stepData.database.port}
                                    onChange={(e) =>
                                        handleStepDataChange('database', 'port', e.target.value)
                                    }
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="database">Database Name</Label>
                            <Input
                                id="database"
                                value={stepData.database.db}
                                onChange={(e) =>
                                    handleStepDataChange('database', 'database', e.target.value)
                                }
                            />
                        </div>
                        <div>
                            <Label htmlFor="user">Username</Label>
                            <Input
                                id="user"
                                value={stepData.database.user}
                                onChange={(e) =>
                                    handleStepDataChange('database', 'user', e.target.value)
                                }
                            />
                        </div>
                        <div>
                            <Label htmlFor="dbPassword">Password</Label>
                            <Input
                                id="dbPassword"
                                type="password"
                                value={stepData.database.password}
                                onChange={(e) =>
                                    handleStepDataChange('database', 'password', e.target.value)
                                }
                                placeholder="Database password"
                            />
                        </div>
                        <Button
                            onClick={(e) => {
                                e.preventDefault();
                                testDatabaseConnectionMutation.mutate({
                                    host: stepData.database.host,
                                    port: stepData.database.port,
                                    db: stepData.database.db,
                                    user: stepData.database.user,
                                    password: stepData.database.password,
                                });
                            }}
                            disabled={
                                !stepData.database.host ||
                                !stepData.database.port ||
                                !stepData.database.db ||
                                !stepData.database.user ||
                                !stepData.database.password ||
                                testDatabaseConnectionMutation.isPending
                            }
                            className="w-full"
                        >
                            {testDatabaseConnectionMutation.isPending && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                            )}
                            Test Database Connection
                        </Button>
                        {validationStatus.database === true && (
                            <Alert>
                                <CheckCircle className="h-4 w-4"/>
                                <AlertDescription>
                                    Database connection successful!
                                </AlertDescription>
                            </Alert>
                        )}
                        {validationStatus.database === false && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4"/>
                                <AlertDescription>
                                    Database connection failed. Please check your settings.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                );

            case 4: // Complete
                return (
                    <div className="text-center space-y-6">
                        <div className="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-12 h-12 text-green-600"/>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold mb-2">
                                Installation Complete!
                            </h2>
                            <p className="text-gray-600">
                                Your iBMS platform is ready to use.
                            </p>
                        </div>
                        {installationId && (
                            <div className="bg-green-50 p-4 rounded-lg">
                                <p className="text-sm text-green-800">
                                    Installation ID:{' '}
                                    <code className="font-mono">{installationId}</code>
                                </p>
                                <p className="text-sm text-green-800 mt-2">
                                    You will be redirected to the dashboard in a few seconds...
                                </p>
                            </div>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-2xl mx-auto px-4">
                {/* Progress Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-2xl font-bold">iBMS Installation</h1>
                        <Badge variant="outline">
                            Step {currentStep + 1} of {STEPS.length}
                        </Badge>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{width: `${((currentStep + 1) / STEPS.length) * 100}%`}}
                        />
                    </div>

                    {/* Current Step Info */}
                    <div className="mt-4">
                        <h2 className="text-lg font-semibold">
                            {STEPS[currentStep].title}
                        </h2>
                        <p className="text-gray-600">{STEPS[currentStep].description}</p>
                    </div>
                </div>

                {/* Step Content */}
                <Card>
                    <CardHeader>
                        <CardTitle>{STEPS[currentStep].title}</CardTitle>
                    </CardHeader>
                    <CardContent>{renderStepContent()}</CardContent>
                </Card>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                    <Button
                        variant="outline"
                        onClick={handlePrevious}
                        disabled={currentStep === 0}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4"/>
                        Previous
                    </Button>

                    <Button onClick={handleNext} disabled={!validateCurrentStep()}>
                        {currentStep === STEPS.length - 1 ? 'Finish' : 'Next'}
                        {currentStep < STEPS.length - 1 && (
                            <ArrowRight className="ml-2 h-4 w-4"/>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
