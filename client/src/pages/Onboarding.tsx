import { useState } from "react";
import { useProfile } from "@/hooks/use-profile";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProfileSchema, type InsertProfile } from "@shared/schema";
import { Loader2, Check } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";

const COUNTRIES = ["USA", "UK", "Canada", "Australia", "Germany", "France", "Japan"];

export default function Onboarding() {
  const { createProfile, isCreating } = useProfile();
  
  const form = useForm<InsertProfile>({
    resolver: zodResolver(insertProfileSchema),
    defaultValues: {
      preferredCountries: [],
      standardizedTests: { ielts: "", gre: "", toefl: "" },
    },
  });

  const onSubmit = (data: InsertProfile) => {
    createProfile(data);
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-display font-bold mb-4">Let's Build Your Profile</h1>
          <p className="text-muted-foreground text-lg">Help our AI understand your academic background and goals.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 md:p-10"
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="educationLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Education Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl">
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="High School">High School</SelectItem>
                          <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                          <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="graduationYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Graduation Year</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="2024" 
                          className="h-12 rounded-xl"
                          {...field}
                          onChange={e => field.onChange(parseInt(e.target.value))} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gpa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPA / Percentage</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 3.8/4.0 or 85%" className="h-12 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="budgetRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annual Budget (USD)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl">
                            <SelectValue placeholder="Select range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="< $20k">Less than $20k</SelectItem>
                          <SelectItem value="$20k - $40k">$20k - $40k</SelectItem>
                          <SelectItem value="$40k - $60k">$40k - $60k</SelectItem>
                          <SelectItem value="> $60k">More than $60k</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="intendedDegree"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Intended Degree</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Master's in CS" className="h-12 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="fieldOfStudy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Field of Study</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Computer Science" className="h-12 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="preferredCountries"
                render={() => (
                  <FormItem>
                    <FormLabel className="text-base">Preferred Countries</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                      {COUNTRIES.map((country) => (
                        <FormField
                          key={country}
                          control={form.control}
                          name="preferredCountries"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={country}
                                className="flex flex-row items-start space-x-3 space-y-0 rounded-xl border p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(country)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, country])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== country
                                            )
                                          )
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer w-full">
                                  {country}
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-muted/30 p-6 rounded-2xl space-y-4">
                 <h3 className="font-semibold text-lg">Test Scores (Optional)</h3>
                 <div className="grid md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="standardizedTests.ielts"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>IELTS</FormLabel>
                          <FormControl>
                            <Input placeholder="Score" className="bg-background" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="standardizedTests.toefl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>TOEFL</FormLabel>
                          <FormControl>
                            <Input placeholder="Score" className="bg-background" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="standardizedTests.gre"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GRE</FormLabel>
                          <FormControl>
                            <Input placeholder="Score" className="bg-background" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                 </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 text-lg rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
                disabled={isCreating}
              >
                {isCreating ? <Loader2 className="animate-spin" /> : "Complete Profile"}
              </Button>
            </form>
          </Form>
        </motion.div>
      </div>
    </div>
  );
}
