'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Select,
  Badge,
  Alert,
  Modal,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Loading,
  ThemeToggle,
} from '@/components/ui';

export default function ComponentShowcase() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAlert, setShowAlert] = useState(true);
  const [activeTab, setActiveTab] = useState('buttons');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Component Showcase
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Demo và test tất cả UI components
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/">
              <Button variant="outline">← Về trang chủ</Button>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="buttons">Buttons</TabsTrigger>
            <TabsTrigger value="inputs">Inputs</TabsTrigger>
            <TabsTrigger value="cards">Cards</TabsTrigger>
            <TabsTrigger value="tables">Tables</TabsTrigger>
            <TabsTrigger value="misc">Misc</TabsTrigger>
          </TabsList>

          {/* Buttons Tab */}
          <TabsContent value="buttons">
            <Card>
              <CardHeader>
                <CardTitle>Button Component</CardTitle>
                <CardDescription>
                  6 variants, 3 sizes, loading states, icons
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Variants */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Variants</h3>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="primary">Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="success">Success</Button>
                    <Button variant="danger">Danger</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="outline">Outline</Button>
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Sizes</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg">Large</Button>
                  </div>
                </div>

                {/* Loading States */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Loading States</h3>
                  <div className="flex flex-wrap gap-3">
                    <Button isLoading>Loading...</Button>
                    <Button variant="success" isLoading>
                      Processing
                    </Button>
                  </div>
                </div>

                {/* With Icons */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">With Icons</h3>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      leftIcon={
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                        </svg>
                      }
                    >
                      Add Item
                    </Button>
                    <Button
                      variant="danger"
                      rightIcon={
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Full Width */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Full Width</h3>
                  <Button fullWidth variant="primary">
                    Full Width Button
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inputs Tab */}
          <TabsContent value="inputs">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Input Component</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input label="Basic Input" placeholder="Enter text..." />
                  <Input
                    label="With Helper Text"
                    helperText="This is helper text"
                    placeholder="Type something"
                  />
                  <Input
                    label="With Error"
                    error="This field is required"
                    placeholder="Error state"
                  />
                  <Input
                    label="With Left Icon"
                    leftIcon={
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    }
                    placeholder="email@example.com"
                  />
                  <Input
                    type="password"
                    label="Password"
                    leftIcon={
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    }
                    placeholder="Enter password"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Select Component</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    label="Basic Select"
                    options={[
                      { value: '', label: 'Choose an option' },
                      { value: '1', label: 'Option 1' },
                      { value: '2', label: 'Option 2' },
                      { value: '3', label: 'Option 3' },
                    ]}
                  />
                  <Select
                    label="With Helper Text"
                    helperText="Select your preferred option"
                    options={[
                      { value: 'a', label: 'Alpha' },
                      { value: 'b', label: 'Beta' },
                      { value: 'c', label: 'Gamma' },
                    ]}
                  />
                  <Select
                    label="Disabled"
                    disabled
                    options={[{ value: '', label: 'Disabled' }]}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cards Tab */}
          <TabsContent value="cards">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Card</CardTitle>
                  <CardDescription>Simple card example</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-400">
                    This is a basic card with header, title, description, and
                    content.
                  </p>
                </CardContent>
              </Card>

              <Card hover>
                <CardHeader>
                  <CardTitle>Hoverable Card</CardTitle>
                  <CardDescription>With hover effect</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-400">
                    This card has hover effect enabled.
                  </p>
                </CardContent>
              </Card>

              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Large Padding</CardTitle>
                  <CardDescription>More spacious</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-400">
                    This card uses large padding.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Badges</CardTitle>
                <CardDescription>Different badge variants and sizes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold mb-2">Variants</h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="default">Default</Badge>
                    <Badge variant="primary">Primary</Badge>
                    <Badge variant="success">Success</Badge>
                    <Badge variant="warning">Warning</Badge>
                    <Badge variant="danger">Danger</Badge>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Sizes</h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge size="sm">Small</Badge>
                    <Badge size="md">Medium</Badge>
                    <Badge size="lg">Large</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tables Tab */}
          <TabsContent value="tables">
            <Card>
              <CardHeader>
                <CardTitle>Table Component</CardTitle>
                <CardDescription>Responsive table with hover effects</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>1</TableCell>
                      <TableCell className="font-medium">Nguyễn Văn A</TableCell>
                      <TableCell>
                        <Badge variant="success">Active</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="primary">Admin</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="danger">
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>2</TableCell>
                      <TableCell className="font-medium">Trần Thị B</TableCell>
                      <TableCell>
                        <Badge variant="warning">Pending</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">Instructor</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="danger">
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>3</TableCell>
                      <TableCell className="font-medium">Lê Văn C</TableCell>
                      <TableCell>
                        <Badge variant="danger">Inactive</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge>User</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="danger">
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Misc Tab */}
          <TabsContent value="misc">
            <div className="space-y-6">
              {/* Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle>Alert Component</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {showAlert && (
                    <Alert
                      type="success"
                      message="This is a success alert message!"
                      dismissible
                      onClose={() => setShowAlert(false)}
                    />
                  )}
                  <Alert type="error" message="This is an error alert message!" />
                  <Alert
                    type="warning"
                    message="This is a warning alert message!"
                  />
                  <Alert type="info" message="This is an info alert message!" />
                </CardContent>
              </Card>

              {/* Modal */}
              <Card>
                <CardHeader>
                  <CardTitle>Modal Component</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => setIsModalOpen(true)}>
                    Open Modal
                  </Button>
                  <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title="Example Modal"
                    size="md"
                  >
                    <div className="space-y-4">
                      <p className="text-slate-600 dark:text-slate-400">
                        This is an example modal dialog. It has a backdrop, ESC key
                        support, and click-outside-to-close functionality.
                      </p>
                      <Input label="Example Input" placeholder="Type something..." />
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => setIsModalOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          onClick={() => setIsModalOpen(false)}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  </Modal>
                </CardContent>
              </Card>

              {/* Loading States */}
              <Card>
                <CardHeader>
                  <CardTitle>Loading Components</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold mb-3">Spinners</h4>
                    <div className="flex items-center gap-4">
                      <Loading.Spinner size="sm" />
                      <Loading.Spinner size="md" />
                      <Loading.Spinner size="lg" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold mb-3">Skeleton Text</h4>
                    <Loading.SkeletonText lines={3} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold mb-3">Skeleton Card</h4>
                    <Loading.SkeletonCard />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <Card>
          <CardContent className="py-6">
            <div className="text-center text-sm text-slate-600 dark:text-slate-400">
              <p className="mb-2">
                🎨 Modern Tailwind Component Library
              </p>
              <p>
                Dark mode, Responsive, Accessible, Animated
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
